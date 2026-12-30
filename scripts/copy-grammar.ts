// Copies Swift's grammar for tree-sitter, one file of a 157 MB package, and its license into dist/; `npm run build` runs it.
import { copyFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const { resolve } = createRequire(import.meta.url);
copyFileSync(resolve('tree-sitter-swift/tree-sitter-swift.wasm'), 'dist/tree-sitter-swift.wasm');
copyFileSync(resolve('tree-sitter-swift/LICENSE'), 'dist/tree-sitter-swift.LICENSE');
