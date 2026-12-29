// Makes dist/apple-docs-map.sqlite from api-map/apple-docs-map.tsv; `npm run build` runs it.
import { mkdir } from 'node:fs/promises';
import { writeDocsMapDb } from './docs-map-db.js';

await mkdir('dist', { recursive: true });
console.log(`${await writeDocsMapDb('api-map/apple-docs-map.tsv', 'dist/apple-docs-map.sqlite')} pages in dist/apple-docs-map.sqlite`);
