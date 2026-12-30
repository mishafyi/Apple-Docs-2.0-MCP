import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { searchStream } from '../../src/tools/search-api.js';

const answer = (results: unknown[]): string => JSON.stringify({ kind: 'search', diff: { append: JSON.stringify({ results }) } });
const full = answer([{}]);
const empty = answer([]);

/** Moves the clock on until `work` is done: reading an answer also takes turns of the event loop, more on a busy computer */
const settled = async <T>(work: Promise<T>): Promise<T> => {
  let done = false;
  void work.finally(() => { done = true; });
  while (!done) {
    await vi.advanceTimersByTimeAsync(500);
  }
  return work;
};

describe('searchStream', () => {
  const answers: string[] = [];
  const asked: number[] = [];
  beforeEach(() => {
    answers.length = 0;
    asked.length = 0;
    vi.useFakeTimers();
    // Apple takes a moment: an answer at once would free the queue before the next search joins it
    vi.stubGlobal('fetch', vi.fn(() => new Promise((resolve) => {
      asked.push(Date.now());
      setTimeout(resolve, 1000, new Response(answers.shift() ?? full));
    })));
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('runs one search after another, lets six wait, and turns the next away at once, unsent', async () => {
    const searches = Array.from({ length: 8 }, (_, i) => searchStream(`${i}`, undefined).catch((error: Error) => error.message));
    const results = await settled(Promise.all(searches));
    expect(results[7]).toContain('6 searches are waiting already');
    expect(results.slice(0, 7)).toEqual(Array(7).fill(full));
    expect(asked).toHaveLength(7);
    expect(asked.slice(1).every((time, i) => time - asked[i] >= 1000)).toBe(true);
  });

  it('asks once more, after a pause, when Apple answers with nothing', async () => {
    answers.push(empty);
    expect(await settled(searchStream('a', undefined))).toBe(full);
    expect(asked).toHaveLength(2);
    expect(asked[1] - asked[0]).toBeGreaterThanOrEqual(15_000);
  });

  it('takes a second empty answer for what it is', async () => {
    answers.push(empty, empty);
    expect(await settled(searchStream('a', undefined))).toBe(empty);
    expect(asked).toHaveLength(2);
  });
});
