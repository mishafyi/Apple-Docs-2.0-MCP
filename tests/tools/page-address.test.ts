import type { Mock } from 'vitest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { smallMap } from '../helpers/docs-map.js';

vi.mock('../../src/utils/http-client.js', async (original) => ({
  ...await original<typeof import('../../src/utils/http-client.js')>(),
  httpClient: { getJson: vi.fn(), finalUrl: vi.fn() },
}));
vi.mock('../../src/tools/search-docs-map.js', async (original) => ({
  ...await original<typeof import('../../src/tools/search-docs-map.js')>(),
  docsMap: () => smallMap,
}));

import { currentAddress } from '../../src/tools/page-address.js';
import { pageCache } from '../../src/utils/cache.js';
import { HttpStatusError, httpClient } from '../../src/utils/http-client.js';

const D = 'https://developer.apple.com';
const status = (code: number): HttpStatusError => new HttpStatusError('GET', D, code, '');

describe('currentAddress', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    pageCache.clear();
  });

  it('keeps an address that has a page', async () => {
    (httpClient.getJson as Mock).mockResolvedValue({});
    expect(await currentAddress(`${D}/documentation/swiftui/text`)).toBe(`${D}/documentation/swiftui/text`);
  });

  it('follows a page Apple moved', async () => {
    (httpClient.getJson as Mock).mockRejectedValue(status(404));
    (httpClient.finalUrl as Mock).mockResolvedValue(`${D}/documentation/xcuiautomation/xcuiapplication`);
    expect(await currentAddress(`${D}/documentation/xctest/xcuiapplication`)).toBe(`${D}/documentation/xcuiautomation/xcuiapplication`);
  });

  it('names the pages a missing one may mean, and stays a 404', async () => {
    (httpClient.getJson as Mock).mockRejectedValue(status(404));
    (httpClient.finalUrl as Mock).mockRejectedValue(status(404));
    const failure = currentAddress(`${D}/documentation/swiftui/requestreviewaction`);
    await expect(failure).rejects.toThrow('storekit/requestreviewaction');
    await expect(failure).rejects.toMatchObject({ status: 404 });
  });

  it('finds the page whose hash or kind suffix Apple changed since, where only one page is at that address', async () => {
    (httpClient.getJson as Mock).mockRejectedValue(status(404));
    (httpClient.finalUrl as Mock).mockRejectedValue(status(404));
    const load = `${D}/documentation/webkit/webpage/load(_:)-32ngj`;
    expect(await currentAddress(`${D}/documentation/webkit/webpage/load(_:)-9xvbt`)).toBe(load);
    expect(await currentAddress(`${D}/documentation/WebKit/WebPage/load(_:)/`)).toBe(load);
    expect(await currentAddress(`${D}/documentation/swiftui/view-swift.protocol/fullscreencover(item:ondismiss:content:)-1ab2c`))
      .toBe(`${D}/documentation/swiftui/view/fullscreencover(item:ondismiss:content:)`);
    await expect(currentAddress(`${D}/documentation/webkit/webview/load(_:)`)).rejects.toThrow('webkit/webpage/load(_:)-32ngj');
  });

  it('passes on any other failure without asking the website', async () => {
    (httpClient.getJson as Mock).mockRejectedValue(status(503));
    await expect(currentAddress(`${D}/documentation/swiftui/text`)).rejects.toMatchObject({ status: 503 });
    expect(httpClient.finalUrl).not.toHaveBeenCalled();
  });

  it('takes a name, a path, and leaves a web page\'s address with its part', async () => {
    (httpClient.getJson as Mock).mockResolvedValue({});
    expect(await currentAddress('ImageRenderer')).toBe(`${D}/documentation/swiftui/imagerenderer`);
    expect(await currentAddress('/documentation/swiftui/text')).toBe(`${D}/documentation/swiftui/text`);
    expect(await currentAddress(`${D}/app-store/review/guidelines/#2.3.7`)).toBe(`${D}/app-store/review/guidelines/#2.3.7`);
  });
});
