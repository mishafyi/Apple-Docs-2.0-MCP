/** Finds the page a caller means: by its address, also where Apple has moved it, or by its name. */
import { cachedJson, pageCache } from '../utils/cache.js';
import { APPLE_URLS } from '../utils/constants.js';
import { httpClient, HttpStatusError } from '../utils/http-client.js';
import { convertToJsonApiUrl } from '../utils/url-converter.js';
import { addressOf, docsMap, pagesLike, samePage } from './search-docs-map.js';

/** A 404 of Apple's for an address its website doesn't know either; says which pages are named alike */
class NoSuchPageError extends HttpStatusError {
  constructor(url: string, alike: string) {
    super('GET', url, 404, 'Not Found');
    this.name = 'NoSuchPageError';
    this.message = `Apple has no page at ${url}.${alike ? ` Pages with that name:\n${alike}` : ' Look it up with search_docs_map.'}`;
  }
}

/** The address `page` stands for: a full one, a path on Apple's site, or a page's name */
const addressFor = (page: string): string =>
  page.startsWith('/') || URL.canParse(page) ? new URL(page, APPLE_URLS.BASE).href : addressOf(docsMap(), page);

/**
 * Where the page is now. A moved page's JSON answers 404 while Apple's website redirects to the new address, so a 404
 * asks the website, then the docs map for the page under another suffix.
 */
export async function currentAddress(page: string): Promise<string> {
  const url = addressFor(page);
  const json = convertToJsonApiUrl(url);
  if (json === null) {
    return url;
  }
  try {
    await cachedJson(pageCache, json);
    return url;
  } catch (error) {
    if (!(error instanceof HttpStatusError) || error.status !== 404) {
      throw error;
    }
  }
  try {
    return await httpClient.finalUrl(url);
  } catch (error) {
    if (!(error instanceof HttpStatusError) || error.status !== 404) {
      throw error;
    }
    const same = samePage(docsMap(), url);
    if (same === undefined) {
      throw new NoSuchPageError(url, pagesLike(docsMap(), url));
    }
    return same;
  }
}
