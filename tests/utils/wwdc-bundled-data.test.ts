/**
 * The bundled WWDC data itself, read through the real loader (wwdc-data-source.test.ts mocks it).
 */

import { describe, it, expect } from 'vitest';
import { existsSync, mkdtempSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import path from 'path';

import { loadGlobalMetadata, loadVideoData, loadYearIndex } from '../../src/utils/wwdc-data-source.js';

describe('Bundled WWDC data', () => {
  it('reads no file outside it, whatever the year and the ID say', async () => {
    const outside = path.join(mkdtempSync(path.join(tmpdir(), 'wwdc-')), '2025-1.json');
    writeFileSync(outside, '{}');
    const year = path.join(path.relative('data/wwdc/videos', path.dirname(outside)), '2025');
    await expect(loadVideoData(year, '1')).rejects.toThrow('not found in the bundled WWDC data');
  });

  it('covers WWDC26, every session with its data file', async () => {
    const meta = await loadGlobalMetadata();
    expect(meta.years).toContain('2026');
    expect(meta.statistics.byYear['2026']).toBeGreaterThan(100);
    const year = await loadYearIndex('2026');
    expect(year.videos.length).toBe(meta.statistics.byYear['2026']);
    for (const video of year.videos) {
      expect(existsSync(path.resolve('data/wwdc', video.dataFile))).toBe(true);
    }
  });
});
