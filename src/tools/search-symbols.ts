import type { DatabaseSync } from 'node:sqlite';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';

import { searchAnswer } from '../utils/telemetry.js';

/** One row of the docs map's `symbols`, which `scripts/build-sf-symbols.ts` makes from macOS's own lists */
interface SymbolRow {
  symbol: string;
  ios: string;
  macos: string;
  watchos: string;
  /** What Apple says it stands for */
  words: string;
  /** Its names in earlier versions of iOS, "arrow.triangle.2.circlepath (iOS 14.0)", the last one first */
  older: string;
  /** The one thing of Apple's it may stand for */
  only_for: string;
}

/** What a symbol's name ends in when it is another one's variant */
const VARIANTS = new Set(['fill', 'circle', 'square', 'slash', 'rectangle', 'app', 'diamond', 'triangle', 'dotted', 'inverse', 'shield', 'hexagon', 'octagon', 'capsule', 'oval']);

/** The symbol a variant belongs to: "heart" for "heart.circle.fill" */
function baseOf(symbol: string, all: ReadonlySet<string>): string {
  const parts = symbol.split('.');
  const own = parts.findLastIndex((part) => !VARIANTS.has(part)) + 1;
  const bases = parts.map((_, index) => parts.slice(0, index + 1).join('.')).slice(Math.max(own - 1, 0));
  return bases.find((name) => all.has(name)) ?? symbol;
}

/** How well one word of the query fits a symbol; 0 when it doesn't. The name counts more than what Apple says of it, a whole word more than its beginning */
function fitOf(word: string, parts: readonly string[], described: readonly string[]): number {
  if (parts.includes(word)) {
    return 4;
  }
  if (described.includes(word)) {
    return 3;
  }
  if (parts.some((part) => part.startsWith(word))) {
    return 2;
  }
  return described.some((text) => text.startsWith(word)) ? 1 : 0;
}

/** How well a symbol fits every word of the query, the shorter name first; null when one word doesn't fit */
function scoreOf(row: SymbolRow, query: string, words: readonly string[]): number | null {
  if (row.symbol === query || row.older.split(', ').some((older) => older.startsWith(`${query} (`))) {
    return 100;
  }
  const parts = row.symbol.split('.');
  const described = row.words.split(/[\s,]+/).filter(Boolean);
  const fits = words.map((word) => fitOf(word, parts, described));
  return fits.includes(0) ? null : fits.reduce((sum, fit) => sum + fit, 0) - parts.length * 0.4;
}

/** A symbol with the others of its family, each named by what it adds and by its version where that is another */
function lineOf(row: SymbolRow, base: string, family: readonly SymbolRow[]): string {
  const others = family.filter((other) => other !== row).map(({ symbol, ios }) =>
    `${symbol === base ? base : symbol.slice(base.length)}${ios === row.ios ? '' : ` (iOS ${ios})`}`);
  return [
    `- **${row.symbol}**`,
    `iOS ${row.ios}, macOS ${row.macos}, watchOS ${row.watchos}`,
    row.words,
    row.older ? `before that ${row.older}` : '',
    row.only_for ? `only for ${row.only_for}, unmodified` : '',
    others.length > 0 ? `also ${others.join(', ')}` : '',
  ].filter(Boolean).join(' · ');
}

/**
 * SF Symbols by name or by what Apple says they stand for, each once with its variants, the best fit first. A name is
 * only a string in Swift: one that is wrong, or newer than the app's iOS, compiles and shows nothing.
 */
export function handleSearchSymbols(map: DatabaseSync, query: string, limit: number): CallToolResult {
  const rows = map.prepare('SELECT * FROM symbols').all() as unknown as SymbolRow[];
  const wanted = query.toLowerCase().replaceAll('*', '').trim();
  const words = wanted.split(/[\s.]+/).filter(Boolean);
  const all = new Set(rows.map(({ symbol }) => symbol));
  const families = Map.groupBy(rows, ({ symbol }) => baseOf(symbol, all));
  const found = [...families].flatMap(([base, family]) => {
    const [best] = family.flatMap((row) => {
      const score = scoreOf(row, wanted, words);
      return score === null ? [] : [{ row, score }];
    }).toSorted((a, b) => b.score - a.score);
    return best ? [{ base, family, ...best }] : [];
  }).toSorted((a, b) => b.score - a.score);
  if (found.length === 0) {
    return searchAnswer(`No SF Symbol is named "${query}" or described so by Apple. Name what the picture shows, in one word ("toilet" for a restroom, ` +
      '"trash" for delete). A name that isn\'t here compiles and shows nothing.', 0);
  }
  const shown = found.slice(0, limit);
  return searchAnswer([
    `# SF Symbols: "${query}"`,
    '',
    `${found.length} ${found.length === 1 ? 'symbol' : 'symbols'}${shown.length < found.length ? `, the closest ${shown.length} below` : ''}, with the first version that has each. ` +
      'On an older one Image(systemName:) compiles and shows nothing.',
    '',
    ...shown.map(({ row, base, family }) => lineOf(row, base, family)),
  ].join('\n'), found.length);
}
