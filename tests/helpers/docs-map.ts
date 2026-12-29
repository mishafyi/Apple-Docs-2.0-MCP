import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { writeDocsMapDb } from '../../scripts/docs-map-db.js';

const db = path.join(mkdtempSync(path.join(tmpdir(), 'docs-map-')), 'map.sqlite');
await writeDocsMapDb(fileURLToPath(new URL('../fixtures/docs-map.tsv', import.meta.url)), db);
/** Seven pages of Apple's documentation as the server's docs map */
export const smallMap = new DatabaseSync(db, { readOnly: true });
