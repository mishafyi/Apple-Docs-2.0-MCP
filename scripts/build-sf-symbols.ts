// Writes api-map/sf-symbols.tsv: every SF Symbol the SF Symbols app shows, in its order, from the lists macOS keeps for it.
// Run it on the newest macOS, before a release: npx tsx scripts/build-sf-symbols.ts
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { SYMBOL_COLUMNS } from './docs-map-db.js';

const LISTS = '/System/Library/CoreServices/CoreGlyphs.bundle/Contents/Resources';
const read = <T>(file: string): T =>
  JSON.parse(execFileSync('plutil', ['-convert', 'json', '-o', '-', `${LISTS}/${file}`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })) as T;

/** A list's names lack a release the other list has, or an only-for note has other words: macOS changed them */
class SymbolListsError extends Error {}

const order = read<string[]>('symbol_order.plist');
const { symbols, year_to_release: releases } =
  read<{ symbols: Record<string, string>; year_to_release: Record<string, Record<'iOS' | 'macOS' | 'watchOS', string>> }>('name_availability.plist');
const words = read<Record<string, string[]>>('symbol_search.plist');
const restrictions = read<Record<string, string>>('symbol_restrictions.strings');
// Old name to new. Those with a release of their own work on earlier versions, where the new name doesn't
const renamed = Object.entries(read<Record<string, string>>('name_aliases.strings')).filter(([name]) => name in symbols);
const olderNames = Map.groupBy(renamed, ([, now]) => now);

const releaseOf = (name: string): Record<'iOS' | 'macOS' | 'watchOS', string> => {
  const release = releases[symbols[name] ?? ''];
  if (!release) {
    throw new SymbolListsError(`${name} has no release in ${LISTS}`);
  }
  return release;
};
/** "This symbol may not be modified and may only be used to refer to Apple’s FaceTime app." is about "Apple’s FaceTime app" */
function onlyFor(name: string): string {
  // Some have no-break spaces
  const note = restrictions[name]?.replace(/\s+/g, ' ');
  if (!note) {
    return '';
  }
  const [, subject] = /^This symbol may not be modified and may only be used to refer to (.+?)\.?$/.exec(note) ?? [];
  if (!subject) {
    throw new SymbolListsError(`${name}'s note reads differently: ${note}`);
  }
  return subject;
}

const rows = order.filter((name) => name in symbols).map((name) => {
  const { iOS, macOS, watchOS } = releaseOf(name);
  const older = (olderNames.get(name) ?? []).map(([old]) => ({ old, ios: releaseOf(old).iOS }))
    .toSorted((a, b) => Number(b.ios) - Number(a.ios)).map(({ old, ios }) => `${old} (iOS ${ios})`);
  return [name, iOS, macOS, watchOS, (words[name] ?? []).join(', '), older.join(', '), onlyFor(name)];
});
writeFileSync('api-map/sf-symbols.tsv', [SYMBOL_COLUMNS, ...rows].map((row) => `${row.join('\t')}\n`).join(''));
console.log(`${rows.length} symbols, ${rows.filter((row) => row[5]).length} of them renamed, ${rows.filter((row) => row[6]).length} only for something of Apple's`);
