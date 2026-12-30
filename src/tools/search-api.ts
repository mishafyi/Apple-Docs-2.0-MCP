/**
 * The requests search_apple_docs sends to Apple's search API, the one developer.apple.com/search calls: the search page
 * fills itself in the browser from this API, so its HTML holds no results
 * (https://github.com/kimsungwhee/apple-docs-mcp/issues/51).
 */
import Bottleneck from 'bottleneck';

import { APPLE_PATHS, APPLE_URLS, RATE_LIMIT } from '../utils/constants.js';
import { httpClient, RequestFailedError } from '../utils/http-client.js';
import { hasResults } from './search-parser.js';

/** Searches one at a time, each some 5 s. Per server process: two sessions searching at once each have their own queue. */
const searchLimiter = new Bottleneck({
  maxConcurrent: 1,
  // One more could wait past the 60 s most clients give a call, and answer nobody
  highWater: RATE_LIMIT.MAX_WAITING_SEARCHES,
  strategy: Bottleneck.strategy.OVERFLOW,
});

/** A search turned away because enough are waiting already */
class SearchQueueFullError extends Error {}

const developerPath = (pathPrefix: string) => ({
  kind: 'and',
  scopes: [{ kind: 'hostname', value: new URL(APPLE_URLS.BASE).hostname }, { kind: 'pathPrefix', value: pathPrefix }],
});

/**
 * Search scopes by `type`, built the way Apple's search page builds its filters
 * (developer.apple.com/search/scripts/search.js); the types search_apple_docs takes are these keys. With no `type`, the
 * search goes unscoped, as the page sends it with no filter. `video` keeps the WWDC sessions, which the bundled WWDC data
 * holds in full.
 */
export const SEARCH_SCOPES = {
  documentation: developerPath(APPLE_PATHS.DOCUMENTATION),
  design: developerPath(APPLE_PATHS.DESIGN),
  sample: { kind: 'documentationRole', value: 'sampleCode' },
  help: developerPath(APPLE_PATHS.HELP),
  video: developerPath(APPLE_PATHS.SESSIONS),
};

export type SearchType = keyof typeof SEARCH_SCOPES;

/**
 * The response stream of one search, read to its end. With no results in it, it is asked for once more after a pause: so
 * Apple turned searches away that came too quickly.
 */
export async function searchStream(query: string, type: SearchType | undefined): Promise<string> {
  const stream = await ask(query, type);
  if (hasResults(stream)) {
    return stream;
  }
  console.error('Apple answered a search with nothing, asking once more', { type, pauseMs: RATE_LIMIT.EMPTY_SEARCH_PAUSE_MS });
  await new Promise((resolve) => {
    setTimeout(resolve, RATE_LIMIT.EMPTY_SEARCH_PAUSE_MS);
  });
  return ask(query, type);
}

async function ask(query: string, type: SearchType | undefined): Promise<string> {
  const searchScope = type === undefined ? undefined : SEARCH_SCOPES[type];
  try {
    return await httpClient.postText(APPLE_URLS.SEARCH_API, {
      text: query,
      targetResultLocale: 'en',
      includedResponses: ['search'],
      ...(searchScope && { searchScope }),
    }, 'application/jsonl', { limiter: searchLimiter });
  } catch (error) {
    if (error instanceof RequestFailedError && error.cause instanceof Bottleneck.BottleneckError) {
      throw new SearchQueueFullError(`${RATE_LIMIT.MAX_WAITING_SEARCHES} searches are waiting already, and they go out one at a time. ` +
        'Search again once they have answered, or look a name up now with search_docs_map.');
    }
    throw error;
  }
}
