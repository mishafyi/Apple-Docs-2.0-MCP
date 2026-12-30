import { describe, expect, it } from 'vitest';
import { handleSearchSymbols } from '../../src/tools/search-symbols.js';
import { RESULTS } from '../../src/utils/telemetry.js';
import { smallMap } from '../helpers/docs-map.js';
import { textOf } from '../helpers/test-helpers.js';

const search = (query: string, limit = 10): string => textOf(handleSearchSymbols(smallMap, query, limit));
const lines = (query: string): string[] => search(query).split('\n').filter((line) => line.startsWith('- '));

describe('search_docs_map, source "symbols"', () => {
  it('finds a symbol by its name, once with all its variants', () => {
    expect(lines('heart')).toEqual([
      '- **heart** · iOS 13.0, macOS 10.15, watchOS 6.0 · love, medical · also .fill, .circle, .rectangle.fill (iOS 15.0)',
      '- **heart.text.square** · iOS 13.0, macOS 10.15, watchOS 6.0 · medical',
    ]);
  });

  it('finds it by what Apple says it stands for, and by a word and a variant', () => {
    expect(lines('hiking')).toEqual(['- **figure.hiking** · iOS 16.0, macOS 13.0, watchOS 9.0 · human, person, sports · also .circle (iOS 17.0)']);
    expect(lines('love')[0]).toContain('**heart**');
    expect(lines('sports person')[0]).toContain('**figure.hiking**');
    expect(lines('heart fill')[0]).toMatch(/^- \*\*heart\.fill\*\* .* also heart, \.circle, \.rectangle\.fill/);
  });

  it('gives a renamed symbol all its names with their versions, under any of them', () => {
    const line = '- **arrow.trianglehead.2.clockwise.rotate.90** · iOS 18.0, macOS 15.0, watchOS 11.0 · refresh, sync · before that arrow.triangle.2.circlepath (iOS 14.0), arrow.2.circlepath (iOS 13.0)';
    expect(lines('sync')).toEqual([line]);
    expect(lines('arrow.triangle.2.circlepath')).toEqual([line]);
    expect(lines('arrow.2.circlepath')).toEqual([line]);
  });

  it('says which symbols may only stand for something of Apple\'s', () => {
    expect(lines('faceid')[0]).toContain('· only for Apple’s Face ID, unmodified');
  });

  it('says how many it found, and what to try when there is none', () => {
    expect(handleSearchSymbols(smallMap, 'heart', 1)._meta).toEqual({ [RESULTS]: 2 });
    expect(search('heart', 1)).toContain('2 symbols, the closest 1 below');
    expect(search('restroom')).toMatch(/^No SF Symbol/);
    expect(handleSearchSymbols(smallMap, 'restroom', 5)._meta).toEqual({ [RESULTS]: 0 });
  });
});
