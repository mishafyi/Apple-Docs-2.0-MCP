import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { searchStream } from '../../src/tools/search-api.js';

describe('searchStream', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // Apple takes a moment: an answer at once would free the queue before the third search joins it
    vi.stubGlobal('fetch', vi.fn(() => new Promise((resolve) => { setTimeout(resolve, 1000, new Response('answer')); })));
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('runs one search, lets two wait, and turns the fourth away at once, unsent', async () => {
    const searches = ['a', 'b', 'c', 'd'].map((query) => searchStream(query, undefined).catch((error: Error) => error.message));
    await vi.advanceTimersByTimeAsync(32_000);
    expect(await searches[3]).toContain('2 searches are waiting already, and Apple takes one every 15 s');
    expect(await Promise.all(searches.slice(0, 3))).toEqual(['answer', 'answer', 'answer']);
    expect(fetch).toHaveBeenCalledTimes(3);
  });
});
