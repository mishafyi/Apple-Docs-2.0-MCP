// Makes dist/apple-docs-map.sqlite from api-map/apple-docs-map.tsv and api-map/sf-symbols.tsv; `npm run build` runs it.
import { mkdir } from 'node:fs/promises';
import { writeDocsMapDb } from './docs-map-db.js';

await mkdir('dist', { recursive: true });
const { pages, symbols } = await writeDocsMapDb('api-map/apple-docs-map.tsv', 'api-map/sf-symbols.tsv', 'dist/apple-docs-map.sqlite');
console.log(`${pages} pages and ${symbols} symbols in dist/apple-docs-map.sqlite`);
