import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { COPIES, FILES, ROOT, written } from '../scripts/agent-plugin.js';

it('keeps what the plugin stores read up to date: node scripts/agent-plugin.ts', () => {
  for (const [file, content] of Object.entries(FILES)) expect(readFileSync(join(ROOT, file), 'utf8'), file).toBe(written(content));
  for (const [from, to] of Object.entries(COPIES)) {
    const listed = statSync(join(ROOT, from)).isDirectory() ? readdirSync(join(ROOT, from), { recursive: true, encoding: 'utf8' }).filter((path) => path.includes('.')) : [''];
    for (const path of listed) expect(readFileSync(join(ROOT, to, path)).equals(readFileSync(join(ROOT, from, path))), join(to, path)).toBe(true);
  }
});
