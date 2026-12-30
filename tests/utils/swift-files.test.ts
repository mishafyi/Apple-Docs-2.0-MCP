import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { swiftFilesAt } from '../../src/utils/swift-files.js';

const root = mkdtempSync(path.join(tmpdir(), 'swift-files-'));
for (const file of ['App/View.swift', 'App/Readme.md', 'Pods/Lib/Lib.swift', '.build/x/Gen.swift', 'Main.swift']) {
  mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
  writeFileSync(path.join(root, file), `// ${file}`);
}
mkdirSync(path.join(root, 'lib.cpp.swift'));

describe('swiftFilesAt', () => {
  it('finds a folder\'s own Swift files, not those of packages, builds and folders that look like one', async () => {
    const files = await swiftFilesAt([root]);
    expect(files.map((file) => path.relative(root, file.path)).toSorted()).toEqual(['App/View.swift', 'Main.swift']);
    expect(files.find((file) => file.path.endsWith('Main.swift'))?.code).toBe('// Main.swift');
  });

  it('takes a single file, once, and says when there is none', async () => {
    const file = path.join(root, 'Pods/Lib/Lib.swift');
    expect((await swiftFilesAt([file, file])).length).toBe(1);
    await expect(swiftFilesAt([path.join(root, 'lib.cpp.swift')])).rejects.toThrow('There is no Swift file in');
  });
});
