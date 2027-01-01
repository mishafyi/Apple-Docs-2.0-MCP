import { createRequire } from 'node:module';
import type { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';

import { searchAnswer } from '../utils/telemetry.js';

/**
 * The docs map, one row a page, which `scripts/build-docs-map-db.ts` makes from `api-map/apple-docs-map.tsv` at each
 * build. SQLite reads it from disk: parsed into memory it took every session's server 620 MB.
 */
const DOCS_MAP_DB = fileURLToPath(new URL('../../dist/apple-docs-map.sqlite', import.meta.url));

/** A `technology` the map has no pages for: answered as an error, not as "no page has it", which a typo would fake */
class UnknownTechnologyError extends Error {}

/** A `kind` no page in the map has */
class UnknownKindError extends Error {}

export interface MapPage {
  url: string;
  title: string;
  kind: string;
  technology: string;
  /** The page it sits under in its technology's sidebar */
  parent: string;
  marks: string;
}

/** A page with the last part of its address, in lowercase */
interface NamedPage extends MapPage {
  name: string;
}

/** A page among all the `total` that matched */
interface CountedPage extends MapPage {
  total: number;
}

/** Bun's own SQLite, whose databases take the calls made here as Node's do */
interface BunSqlite {
  Database: new (file: string, options: { readonly: boolean }) => DatabaseSync;
}

/** The map by the runtime's SQLite. Some run the server on Bun, which has had Node's only since 1.4, so it isn't imported. */
function openMap(): DatabaseSync {
  const node = process.getBuiltinModule('node:sqlite') as { DatabaseSync: typeof DatabaseSync } | undefined;
  return node ? new node.DatabaseSync(DOCS_MAP_DB, { readOnly: true })
    : new (createRequire(import.meta.url)('bun:sqlite') as BunSqlite).Database(DOCS_MAP_DB, { readonly: true });
}

let opened: DatabaseSync | undefined;
/** The package's docs map, opened at the first use */
export const docsMap = (): DatabaseSync => (opened ??= openMap());

/** `text` for a LIKE pattern: "_" and "%" are signs of a Swift name here, not wildcards */
const escaped = (text: string): string => text.replace(/[\\%_]/g, '\\$&');
const containing = (text: string): string => `%${escaped(text)}%`;
const LIKE = 'LIKE ? ESCAPE \'\\\'';
const COLUMNS = 'url, title, kind, technology, parent, marks';
/** The most pages of one name an error lists */
const ALIKE_SHOWN = 10;

const line = (page: MapPage): string => `- **${page.title}** · ${page.kind}${page.marks ? ` · ${page.marks}` : ''} · ` +
  `${page.technology}${page.parent ? ` › ${page.parent}` : ''} · ${page.url}`;

/**
 * The map's pages for `query`: those with it whole in their title or in their address's last part, which keeps Apple's
 * short name ("waitforexistence(timeout:)") where a title may spell out types, then those with its every word, split at
 * spaces and dots; the shortest titles first. Within `technologies` (by name or ID, every page their sidebars list) and
 * `kind` when given; where those leave nothing, the pages elsewhere.
 */
export function handleSearchDocsMap(map: DatabaseSync, query: string, technologies: string[], kind: string | undefined,
  limit: number): CallToolResult {
  const built = String(map.prepare('SELECT built FROM map').get()?.['built']);
  const ids = technologies.map((name) =>
    map.prepare('SELECT id FROM technologies WHERE name = ?1 COLLATE NOCASE OR id = ?1 COLLATE NOCASE').get(name)?.['id']);
  const unknown = technologies.filter((_, index) => ids[index] === undefined);
  if (unknown.length > 0) {
    throw new UnknownTechnologyError(`The docs map has no technology named ${unknown.map((name) => `"${name}"`).join(', ')}; ` +
      'use a name as list_technologies or these results show it ("SwiftUI", "Human Interface Guidelines"), or its ID ("swiftui").');
  }
  const kinds = map.prepare('SELECT name FROM kinds').all().map((row) => row['name']);
  if (kind !== undefined && !kinds.includes(kind)) {
    throw new UnknownKindError(`No page in the docs map is of kind "${kind}"; its kinds: ${kinds.join(', ')}.`);
  }
  const phrase = query.toLowerCase().replaceAll('*', '').trim();
  const words = phrase.split(/[\s.]+/).filter(Boolean);
  const whole = `(title ${LIKE} OR name ${LIKE})`;
  // A query of wildcards alone has no words: every page
  const matched = `(${whole} OR (${words.map(() => `(title ${LIKE} OR url ${LIKE})`).join(' AND ') || 'TRUE'}))`;
  const matchedValues = [phrase, phrase, ...words.flatMap((word) => [word, word])].map(containing);
  const scoped = [
    ...(ids.length > 0 ? [`(${ids.map(() => 'technology_id = ? OR \', \' || listed_in || \',\' LIKE \'%, \' || ? || \',%\'').join(' OR ')})`] : []),
    ...(kind === undefined ? [] : ['kind = ?']),
  ];
  const scopedValues = [...ids.flatMap((id) => [String(id), String(id)]), ...(kind === undefined ? [] : [kind])];
  const pagesWhere = (conditions: string[], values: string[]): CountedPage[] =>
    map.prepare(`SELECT ${COLUMNS}, count(*) OVER () AS total FROM pages WHERE ${conditions.join(' AND ')} ` +
      `ORDER BY ${whole} DESC, length(title), url LIMIT ?`)
      .all(...values, ...matchedValues.slice(0, 2), limit) as unknown as CountedPage[];
  const scope = [technologies.length > 0 ? ` in ${technologies.join(', ')}` : '', kind ? ` of kind ${kind}` : ''].join('');
  const inScope = pagesWhere([matched, ...scoped], [...matchedValues, ...scopedValues]);
  const pages = inScope.length > 0 || scope === '' ? inScope : pagesWhere([matched], matchedValues);
  const total = pages[0]?.total;
  if (total === undefined) {
    return searchAnswer(`No page in the docs map (built ${built}) has "${query}" in its title or address. ` +
      'Search by what it does with search_apple_docs.', 0);
  }
  const count = `${total} ${total === 1 ? 'page' : 'pages'}${pages.length < total ? `, the closest ${pages.length} below` : ''}`;
  return searchAnswer([
    `# Docs map: "${query}"${scope}`,
    '',
    `${inScope.length > 0 ? `${count}.` : `None${scope}; elsewhere, ${count}.`} The map was built ${built}; read a page with get_apple_doc_content.`,
    '',
    ...pages.map(line),
  ].join('\n'), total);
}

/** A name no page has, or that several have: with the pages it may mean */
class PageNameError extends Error {}

/** The last part of a page's address without labels and the hash Apple adds where addresses collide: "load(_:)-32ngj" is "load" */
const baseOf = (name: string): string => name.replace(/(\(.*\))?(-[0-9a-z]{4,6}|-swift\.[a-z.]+)?$/, '');

/** The pages named `base`, whatever their labels, the shortest addresses first */
const pagesNamed = (map: DatabaseSync, base: string): NamedPage[] =>
  (map.prepare(`SELECT ${COLUMNS}, name FROM pages WHERE name ${LIKE} ORDER BY length(url)`)
    .all(`${escaped(base)}%`) as unknown as NamedPage[])
    .filter((page) => baseOf(page.name) === base);

/**
 * The address of the one page named `name`: an API's name as code writes it ("ImageRenderer", "View.sheet",
 * "waitForExistence(timeout:)") or an article's title. Without labels, a function's overloads are several pages.
 */
export function addressOf(map: DatabaseSync, name: string): string {
  const parts = name.toLowerCase().split(/[./](?=[^\s])/);
  const last = parts.at(-1) ?? '';
  const named = pagesNamed(map, last.split('(')[0] ?? '').filter((page) =>
    parts.slice(0, -1).every((part) => page.url.toLowerCase().includes(`/${part}/`)) &&
    (!last.includes('(') || page.name === last || page.name.startsWith(`${last}-`)));
  // Code tells a type from a property by its capital: "ScrollView" is SwiftUI's view, not a web view's scrollView
  const types = /^[A-Z]/.test(name) ? named.filter((page) => page.title === name) : [];
  // An article goes by its title, which its address may shorten
  const pages = types.length > 0 ? types : named.length > 0 ? named
    : map.prepare(`SELECT ${COLUMNS} FROM pages WHERE title = ? COLLATE NOCASE`).all(name) as unknown as MapPage[];
  const [page, ...others] = pages;
  if (!page) {
    throw new PageNameError(`No page is named "${name}"; look it up with search_docs_map, or search_apple_docs for what it does`);
  }
  if (others.length > 0) {
    throw new PageNameError(`${pages.length} pages are named "${name}"${pages.length > ALIKE_SHOWN ? `, the first ${ALIKE_SHOWN} below` : ''}; ` +
      `read one by its address:\n${pages.slice(0, ALIKE_SHOWN).map(line).join('\n')}`);
  }
  return page.url;
}

/**
 * An address without what Apple adds where addresses collide, which a later build of the docs changes: a hash
 * ("load(_:)-32ngj") or a kind ("pattern-swift.struct")
 */
const lasting = (url: string): string => url.toLowerCase().replace(/(-[0-9a-z]{4,6}|-swift\.[a-z.]+)(?=\/|$)/g, '');

/** The one page that stands at `url` but for such an addition, if there is exactly one; an article's address ends in words */
export function samePage(map: DatabaseSync, url: string): string | undefined {
  const { origin, pathname } = new URL(url);
  const wanted = lasting(`${origin}${decodeURIComponent(pathname)}`.replace(/\/$/, ''));
  const [page, ...others] = pagesNamed(map, baseOf(wanted.slice(wanted.lastIndexOf('/') + 1)))
    .filter(({ url: address, kind }) => kind !== 'article' && lasting(address) === wanted);
  return others.length === 0 ? page?.url : undefined;
}

/** The pages named like the missing one at `url`, those whose address starts most like it first: what one guessed or grown old may mean */
export function pagesLike(map: DatabaseSync, url: string): string {
  const wanted = url.toLowerCase().replace(/\/$/, '');
  const shared = (page: NamedPage): number => [...wanted, ''].findIndex((char, index) => page.url[index]?.toLowerCase() !== char);
  return pagesNamed(map, baseOf(wanted.slice(wanted.lastIndexOf('/') + 1)))
    .toSorted((a, b) => shared(b) - shared(a)).slice(0, ALIKE_SHOWN).map(line).join('\n');
}
