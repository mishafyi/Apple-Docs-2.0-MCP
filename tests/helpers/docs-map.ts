import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { writeDocsMapDb } from '../../scripts/docs-map-db.js';

const fixture = (name: string): string => fileURLToPath(new URL(`../fixtures/${name}`, import.meta.url));

/** The pages in a fixture, with ten SF Symbols, as the server's docs map */
export async function mapOf(pages: string): Promise<DatabaseSync> {
  const db = path.join(mkdtempSync(path.join(tmpdir(), 'docs-map-')), 'map.sqlite');
  await writeDocsMapDb(fixture(pages), fixture('sf-symbols.tsv'), db);
  return new DatabaseSync(db, { readOnly: true });
}

/** Nine pages of Apple's documentation */
export const smallMap = await mapOf('docs-map.tsv');
