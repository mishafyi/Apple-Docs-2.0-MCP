import path from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import type { Parser } from 'web-tree-sitter';

import type { RenderNode } from '../types/docc.js';
import { cachedJson, pageCache } from '../utils/cache.js';
import { parametersOf, readSwift, type Call, type Parameter, type SwiftFile, type Use } from '../utils/swift-code.js';
import { searchAnswer } from '../utils/telemetry.js';
import { jsonApiUrlOf } from '../utils/url-converter.js';
import { formatInlineContent } from './doc-formatter.js';

/** What an API's page says about it */
export interface ApiPage {
  /** What Apple says to use instead */
  note: string;
  /** The version of iOS it is deprecated in, the newest there is when Xcode keeps quiet about it */
  deprecated: string | undefined;
  /** Its overloads */
  declarations: string[];
}

/** A page of the docs map a name in the code may mean */
interface Candidate {
  url: string;
  title: string;
  kind: string;
  isDeprecated: boolean;
  /** The type it is a member of, in lowercase */
  owner: string;
  /** In lowercase; none for what isn't called */
  labels: string[];
}

/** A name in a file */
interface Place<T> {
  file: string;
  item: T;
}

/** Frameworks a file sees through the ones it imports, by their IDs in the documentation */
const SEEN_THROUGH: Readonly<Record<string, readonly string[]>> = {
  avfoundation: ['avfaudio', 'coremedia'],
  cocoa: ['appkit', 'foundation', 'coregraphics', 'quartzcore'],
  xctest: ['xcuiautomation', 'foundation'],
  swiftui: ['uikit', 'foundation', 'combine', 'coregraphics', 'quartzcore'],
  uikit: ['foundation', 'coregraphics', 'quartzcore'],
  appkit: ['foundation', 'coregraphics', 'quartzcore'],
};
const TYPES = new Set(['struct', 'class', 'enum', 'protocol', 'typealias']);
const CALLED = new Set(['method', 'func', 'macro']);
const VALUES = new Set(['property', 'var', 'case', 'typealias']);
/** A name in the map without its labels */
const BASE = 'CASE instr(name, \'(\') WHEN 0 THEN name ELSE substr(name, 1, instr(name, \'(\') - 1) END';

const isBefore = (version: string, other: string): boolean => version.localeCompare(other, 'en', { numeric: true }) < 0;

/** The map's pages for the names a check asks about, by name in lowercase; every initializer is under "init" */
function pagesFor(map: DatabaseSync, files: readonly SwiftFile[]): Map<string, Candidate[]> {
  // Code without an import is an excerpt, mostly of a view
  const imported = files.flatMap(({ imports }) => (imports.length > 0 ? imports : ['SwiftUI'])).map((name) => name.toLowerCase());
  const technologies = [...new Set(['swift', ...imported, ...imported.flatMap((name) => SEEN_THROUGH[name] ?? [])])];
  const names = [...new Set(['init', ...files.flatMap(({ uses }) => uses.map(({ name }) => name.toLowerCase()))])];
  const rows = map.prepare(`SELECT url, name, title, kind, marks, ${BASE} AS base FROM pages ` +
    `WHERE technology_id IN (${technologies.map(() => '?').join()}) AND base IN (${names.map(() => '?').join()})`)
    .all(...technologies, ...names) as unknown as { url: string; name: string; title: string; kind: string; marks: string; base: string }[];
  return new Map([...Map.groupBy(rows, ({ base }) => base)].map(([base, group]) => [base, group.map(({ url, name, title, kind, marks }) => ({
    url, title, kind, isDeprecated: marks.includes('deprecated'),
    owner: url.split('/').at(-2) ?? '',
    labels: (/\(([^)]*)\)/.exec(name)?.[1] ?? '').split(':').filter(Boolean),
  }))]));
}

/** The name a page's title gives, as code writes it: "foregroundColor" in "func foregroundColor(Color?) -> some View" */
const nameIn = (title: string): string => /(?:^|\s)(?:func|var|let|case|macro|typealias|associatedtype)\s+`?(\w+)/.exec(title)?.[1] ?? /^\w+/.exec(title)?.[0] ?? title;

/** Where the labels after the ones a call passes start; -1 when it can't be a call of this */
function restAfter(call: Call, labels: readonly string[]): number {
  // What a call leaves out has a default
  return call.labels.reduce((at, label) => {
    const found = at < 0 ? -1 : labels.indexOf(label.toLowerCase(), at);
    return found < 0 ? -1 : found + 1;
  }, 0);
}

/** Whether a call can mean something with these labels: what it passes comes in their order, the closures last */
function fits(call: Call, labels: readonly string[]): boolean {
  const end = call.closures.reduce((at, { label }) => {
    const found = at < 0 ? -1 : label === null ? at : labels.indexOf(label.toLowerCase(), at);
    return found < 0 || found >= labels.length ? -1 : found + 1;
  }, restAfter(call, labels));
  return end >= 0;
}

/** Whether an overload has a parameter for each trailing closure, one that hands it as much as it takes */
function takes(call: Call, parameters: readonly Parameter[]): boolean {
  const rest = parameters.slice(Math.max(restAfter(call, parameters.map(({ label }) => label.toLowerCase())), 0));
  return call.closures.every((closure) => rest.some(({ label, closure: handed }) => handed === closure.parameters && (closure.label === null || closure.label === label)));
}

/** The pages a use may mean, by its kind, its owner and its labels */
function candidatesOf(use: Use, pages: ReadonlyMap<string, readonly Candidate[]>): readonly Candidate[] {
  const alike = (pages.get(use.name.toLowerCase()) ?? []).filter(({ title }) => nameIn(title) === use.name);
  const { call } = use;
  if (use.kind === 'type') {
    const types = alike.filter(({ kind }) => TYPES.has(kind));
    if (types.length > 0 && types.every(({ isDeprecated }) => isDeprecated)) {
      return types;
    }
    return call ? (pages.get('init') ?? []).filter(({ owner, labels }) => owner === use.name.toLowerCase() && fits(call, labels)) : [];
  }
  const kinds = alike.filter(({ kind }) => (call ? CALLED : VALUES).has(kind));
  // On a value whose type the code doesn't show, only a modifier of SwiftUI's is safe to tell by its name
  const owners = use.owners.length > 0 ? use.owners.map((name) => name.toLowerCase()) : ['view'];
  // A name by itself is a function only when it belongs to no type
  const owned = use.kind === 'implicit' ? kinds : kinds.filter(({ kind, owner }) => (use.kind === 'free' ? kind !== 'method' : owners.includes(owner)));
  return call ? owned.filter(({ labels }) => fits(call, labels)) : owned;
}

/** The outdated page a use means; undefined when it means a current one, or could */
async function outdatedOf(use: Use, candidates: readonly Candidate[], pageOf: (url: string) => Promise<ApiPage | undefined>): Promise<Candidate | undefined> {
  const [first] = candidates.filter(({ isDeprecated }) => isDeprecated);
  if (!first || candidates.every(({ isDeprecated }) => isDeprecated)) {
    return first;
  }
  const { call } = use;
  if (!call) {
    return undefined;
  }
  if (call.closures.length === 0) {
    const exact = candidates.filter(({ labels }) => labels.length === call.labels.length);
    return exact.length > 0 && exact.every(({ isDeprecated }) => isDeprecated) ? exact[0] : undefined;
  }
  // Overloads that differ in what they hand to a closure, as onChange's do. One that can't be read may be meant
  const meant = await Promise.all(candidates.map(async (candidate) => {
    const own = parametersOf(candidate.title);
    const overloads = own ? [own] : (await pageOf(candidate.url))?.declarations.flatMap((text) => {
      const parameters = parametersOf(text);
      return parameters ? [parameters] : [];
    }) ?? [];
    return overloads.length === 0 || overloads.some((parameters) => takes(call, parameters)) ? [candidate] : [];
  }));
  const left = meant.flat();
  return left.length > 0 && left.every(({ isDeprecated }) => isDeprecated) ? left[0] : undefined;
}

/** Whether a name is the code's own; a member of a type of Apple's isn't, whatever else has its name */
function isOwn({ name, owners }: Use, declared: ReadonlySet<string>): boolean {
  const [owner, ...others] = owners;
  return declared.has(name) && (owner === undefined || others.length > 0 || declared.has(owner));
}

/** How code names it: "foregroundColor(_:)", "UIScreen.main", "Section.init(header:content:)" */
function displayName({ name, kind, owners }: Use, { title, labels, kind: pageKind }: Candidate): string {
  const cased = parametersOf(title)?.map(({ label }) => label) ?? /\(([^)]*)\)/.exec(title)?.[1]?.split(':').filter(Boolean) ?? labels;
  const signature = CALLED.has(pageKind) || pageKind === 'init' ? `(${cased.map((label) => `${label}:`).join('')})` : '';
  if (pageKind === 'init') {
    return `${name}.init${signature}`;
  }
  const [owner] = owners;
  return `${kind === 'member' && owner && owner !== 'View' && owner !== 'EnvironmentValues' ? `${owner}.` : ''}${name}${signature}`;
}

/** The most files one finding lists */
const FILES_SHOWN = 12;
/** "Trail.swift:2, 5; Map.swift:9" */
function placesOf(places: readonly Place<{ line: number }>[]): string {
  const files = [...Map.groupBy(places, ({ file }) => file)].map(([file, inFile]) => `${file}:${[...new Set(inFile.map(({ item }) => item.line))].join(', ')}`);
  return `${files.slice(0, FILES_SHOWN).join('; ')}${files.length > FILES_SHOWN ? `; and ${files.length - FILES_SHOWN} more files` : ''}`;
}

/** Each file by the end of its path: its name, or as much more as tells it from another of that name */
function shortNames(paths: readonly string[]): ReadonlyMap<string, string> {
  const parts = paths.map((file) => file.split(path.sep));
  return new Map(paths.map((file, index) => {
    const own = parts[index] ?? [];
    const enough = own.findIndex((_, count) => count > 0 && parts.filter((other) => other.slice(-count).join() === own.slice(-count).join()).length === 1);
    return [file, own.slice(enough > 0 ? -enough : 0).join('/')];
  }));
}

/** The symbols that show nothing: names Apple doesn't have, and names the app's first iOS doesn't have yet */
function symbolLines(map: DatabaseSync, symbols: readonly Place<{ name: string; line: number }>[], ios: string | undefined): string[] {
  const rows = map.prepare('SELECT symbol, ios, older FROM symbols').all() as unknown as { symbol: string; ios: string; older: string }[];
  const current = new Map(rows.map((row) => [row.symbol, row]));
  const older = new Set(rows.flatMap((row) => row.older.split(', ').map((name) => name.replace(/ \(.*/, ''))));
  return [...Map.groupBy(symbols, ({ item }) => item.name)].flatMap(([name, places]) => {
    const row = current.get(name);
    if (!row) {
      return older.has(name) ? [] : [`- **${name}** · no SF Symbol has this name, so nothing shows · ${placesOf(places)}`];
    }
    return ios !== undefined && isBefore(ios, row.ios)
      ? [`- **${name}** · an SF Symbol from iOS ${row.ios} on, and nothing shows before${row.older ? `; until then ${row.older}` : ''} · ${placesOf(places)}`]
      : [];
  });
}

/**
 * What in Swift files is outdated by Apple's documentation, with Apple's advice, and which SF Symbols show nothing. The
 * compiler is silent about both: Apple deprecates most of SwiftUI's old APIs "in the future", and a symbol's name is a
 * string. A name that could also mean something current is left out. `ios` is the first version the app runs on.
 */
export async function checkSwift(map: DatabaseSync, parser: Parser, files: readonly { path: string; code: string }[], ios: string | undefined,
  pageOf: (url: string) => Promise<ApiPage>): Promise<CallToolResult> {
  const short = shortNames(files.map((file) => file.path));
  const read = files.map((file) => ({ file: short.get(file.path) ?? file.path, ...readSwift(parser, file.code) }));
  const declared = new Set(read.flatMap((file) => [...file.declared]));
  const uses = read.flatMap(({ file, uses: inFile }) => inFile.filter((use) => !isOwn(use, declared)).map((item) => ({ file, item })));
  const symbols = read.flatMap(({ file, symbols: inFile }) => inFile.map((item) => ({ file, item })));
  const pages = pagesFor(map, read);
  const newest = String(map.prepare('SELECT ios FROM symbols').all().map((row) => String(row['ios'])).toSorted((a, b) => (isBefore(a, b) ? 1 : -1))[0]);

  const unread = new Map<string, string>();
  const tryPage = async (url: string): Promise<ApiPage | undefined> => {
    try {
      return await pageOf(url);
    } catch (error) {
      unread.set(url, error instanceof Error ? error.message : String(error));
      return undefined;
    }
  };
  const outdated = (await Promise.all(uses.map(async (place) => {
    const candidates = candidatesOf(place.item, pages);
    const page = candidates.some(({ isDeprecated }) => isDeprecated) ? await outdatedOf(place.item, candidates, tryPage) : undefined;
    return page ? [{ ...place, page }] : [];
  }))).flat();
  // In a chain the last call is read first
  const inOrder = outdated.toSorted((a, b) => (a.file === b.file ? a.item.line - b.item.line : 0));
  const lines = (await Promise.all([...Map.groupBy(inOrder, ({ page }) => page.url)].map(async ([url, places]): Promise<string[]> => {
    const [first] = places;
    if (!first) {
      return [];
    }
    const name = displayName(first.item, first.page);
    const page = await tryPage(url);
    if (!page) {
      return [`- **${name}** · deprecated; its page couldn't be read (${unread.get(url)}) · ${placesOf(places)} · ${url}`];
    }
    const { note, deprecated } = page;
    const isQuiet = deprecated === undefined || !isBefore(deprecated, newest);
    // Its replacement needs a newer iOS than the app's first one
    if (!isQuiet && ios !== undefined && isBefore(ios, deprecated)) {
      return [];
    }
    return [`- **${name}** · ${note || 'Apple names no replacement.'} · ${isQuiet ? 'Xcode doesn\'t say so' : `deprecated in iOS ${deprecated}`} · ${placesOf(places)} · ${url}`];
  }))).flat();
  const named = new Set(outdated.map(({ page }) => page.url));
  const unknown = [...unread].filter(([url]) => !named.has(url)).map(([url, why]) => `Calls of this weren't told from an outdated one, as its page couldn't be read (${why}): ${url}`);
  const found = [...lines, ...symbolLines(map, symbols, ios)];

  const heading = `# Swift check: ${files.length} ${files.length === 1 ? 'file' : 'files'}`;
  const names = new Set(uses.map(({ item }) => item.name)).size;
  const looked = `${names} names and ${symbols.length} ${symbols.length === 1 ? 'symbol' : 'symbols'} checked against Apple's documentation of ${String(map.prepare('SELECT built FROM map').get()?.['built'])}`;
  return searchAnswer([
    heading, '',
    found.length === 0 ? `Nothing to repair: ${looked}.` : `${found.length} ${found.length === 1 ? 'thing' : 'things'} to repair; ${looked}.`,
    ...(found.length > 0 ? ['', ...found] : []),
    ...(unknown.length > 0 ? ['', ...unknown] : []),
  ].join('\n'), found.length);
}

/** An API's page, for `checkSwift` */
export async function readApiPage(url: string): Promise<ApiPage> {
  const page = await cachedJson<RenderNode>(pageCache, jsonApiUrlOf(url));
  const note = (page.deprecationSummary ?? []).flatMap((block) => ('type' in block && block.type === 'paragraph' ? [formatInlineContent(block.inlineContent, page.references)] : []));
  const textOf = (tokens: readonly { text?: string }[]): string => tokens.map(({ text }) => text ?? '').join('');
  return {
    // Names without their links: the page itself has them
    note: note.join(' ').replace(/\[([^\]]+)\]\([^\s()]*(?:\([^()]*\)[^\s()]*)*\)/g, '$1').trim(),
    deprecated: page.metadata?.platforms?.find(({ name }) => name === 'iOS')?.deprecatedAt,
    declarations: (page.primaryContentSections ?? []).flatMap((section) => (section.kind === 'declarations'
      ? section.declarations.flatMap(({ tokens, otherDeclarations }) => [textOf(tokens), ...(otherDeclarations?.declarations ?? []).map((other) => textOf(other.tokens))]) : [])),
  };
}
