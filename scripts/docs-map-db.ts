/** The docs map as the server searches it: SQLite, made from the map `build-docs-map.ts` writes and the symbols of `build-sf-symbols.ts`. */
import { open, readFile, rm } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';

/** The map's columns, in the order `build-docs-map.ts` writes them */
export const MAP_COLUMNS = ['url', 'title', 'kind', 'technology', 'group', 'tree', 'technology_id', 'marks', 'listed_in'] as const;
/** The file beside a map holding the day it was built, YYYY-MM-DD: a file's own date is the day npm installed it */
export const builtPathOf = (mapPath: string): string => `${mapPath.replace(/\.tsv$/, '')}-built.txt`;

/** The symbols' columns, in the order `build-sf-symbols.ts` writes them */
export const SYMBOL_COLUMNS = ['symbol', 'ios', 'macos', 'watchos', 'words', 'older', 'only_for'] as const;

/** A file without the columns this version reads: built by another version of its script */
class MapColumnsError extends Error {}

/** Adds the symbols at `tsv` to the map, in their order; the number of them */
async function addSymbols(map: DatabaseSync, tsv: string): Promise<number> {
  const [head, ...rows] = (await readFile(tsv, 'utf8')).replace(/\n$/, '').split('\n');
  if (head !== SYMBOL_COLUMNS.join('\t')) {
    throw new MapColumnsError(`${tsv} has the columns ${head}; rebuild it with scripts/build-sf-symbols.ts`);
  }
  map.exec(`CREATE TABLE symbols (${SYMBOL_COLUMNS.map((column) => `${column} TEXT`).join(', ')});`);
  const insert = map.prepare(`INSERT INTO symbols VALUES (${SYMBOL_COLUMNS.map(() => '?').join(', ')})`);
  for (const row of rows) {
    insert.run(...row.split('\t'));
  }
  return rows.length;
}

/** Writes the map at `tsv` and the symbols at `symbolsTsv` to a new SQLite file at `db`; the number of each in it */
export async function writeDocsMapDb(tsv: string, symbolsTsv: string, db: string): Promise<{ pages: number; symbols: number }> {
  await rm(db, { force: true });
  const map = new DatabaseSync(db);
  map.exec(`PRAGMA journal_mode = OFF; PRAGMA synchronous = OFF; BEGIN;
    CREATE TABLE pages (url TEXT, name TEXT, title TEXT, kind TEXT, technology TEXT, technology_id TEXT, parent TEXT, marks TEXT, listed_in TEXT);`);
  const insert = map.prepare('INSERT INTO pages VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
  let pages = -1;
  for await (const row of (await open(tsv)).readLines()) {
    pages += 1;
    if (pages === 0) {
      if (row !== MAP_COLUMNS.join('\t')) {
        throw new MapColumnsError(`${tsv} has the columns ${row}; rebuild it with scripts/build-docs-map.ts`);
      }
      continue;
    }
    const [url = '', title = '', kind = '', technology = '', , tree = '', technologyId = '', marks = '', listedIn = ''] = row.split('\t');
    // The address's last part keeps the short name, "waitforexistence(timeout:)", where a title may spell out types
    const name = url.slice(url.lastIndexOf('/') + 1).toLowerCase();
    insert.run(url, name, title, kind, technology, technologyId, tree.split(' › ').pop() ?? '', marks, listedIn);
  }
  map.exec(`CREATE TABLE technologies AS SELECT DISTINCT technology AS name, technology_id AS id FROM pages;
    CREATE TABLE kinds AS SELECT DISTINCT kind AS name FROM pages ORDER BY kind;
    CREATE TABLE map (built TEXT);`);
  map.prepare('INSERT INTO map VALUES (?)').run((await readFile(builtPathOf(tsv), 'utf8')).trim());
  const symbols = await addSymbols(map, symbolsTsv);
  map.exec('COMMIT;');
  map.close();
  return { pages, symbols };
}
