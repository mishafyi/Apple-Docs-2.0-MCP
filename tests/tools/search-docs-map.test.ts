import { describe, expect, it } from 'vitest';
import { addressOf, handleSearchDocsMap, pagesLike } from '../../src/tools/search-docs-map.js';
import { smallMap } from '../helpers/docs-map.js';
import { RESULTS } from '../../src/utils/telemetry.js';
import { textOf } from '../helpers/test-helpers.js';

const search = (query: string, technologies: string[] = [], kind?: string): string =>
  textOf(handleSearchDocsMap(smallMap, query, technologies, kind, 10));
const WAIT = 'xcuiautomation/xcuielement/waitforexistence(timeout:)';

describe('search_docs_map', () => {
  it('finds a function by its name and labels where the title spells out the types', () => {
    expect(search('waitForExistence(timeout:)')).toContain(WAIT);
  });

  it('takes "_" as a sign, not as any letter', () => {
    expect(search('load(_:)')).toContain('webkit/webpage/load(_:)-32ngj');
    expect(search('load(x:)')).toMatch(/^No page/);
  });

  it('finds a page by words that its title and address hold between them', () => {
    expect(search('WebPage load')).toContain('webkit/webpage/load(_:)-32ngj');
    expect(search('XCUIElement.waitForExistence')).toContain(WAIT);
  });

  it('ignores wildcards', () => {
    expect(search('*ImageRenderer*')).toContain('swiftui/imagerenderer');
    expect(search('*', ['SwiftUI'], 'method')).toMatch(/\n1 page\. /);
  });

  it('says so when the page is in another technology, and shows it', () => {
    const answer = search('waitForExistence', ['SwiftUI']);
    expect(answer).toContain('None in SwiftUI; elsewhere, 1 page.');
    expect(answer).toContain(WAIT);
  });

  it('keeps a page another technology\'s sidebar lists', () => {
    expect(search('RequestReviewAction', ['SwiftUI'])).toMatch(/\n1 page\. /);
  });

  it('says how many pages it found, for the usage event', () => {
    expect(handleSearchDocsMap(smallMap, 'fullScreenCover', [], undefined, 1)._meta).toEqual({ [RESULTS]: 2 });
    expect(handleSearchDocsMap(smallMap, 'nosuchthing', [], undefined, 1)._meta).toEqual({ [RESULTS]: 0 });
  });

  it('answers an unknown technology and an unknown kind with an error', () => {
    expect(() => search('x', ['SwiftUII'])).toThrow('no technology named "SwiftUII"');
    expect(() => search('x', [], 'structs')).toThrow('its kinds: article, class, method, property, struct');
  });
});

describe('addressOf', () => {
  it.each([
    ['ImageRenderer', 'swiftui/imagerenderer'],
    ['XCUIElement.waitForExistence(timeout:)', WAIT],
    ['WebPage.load(_:)', 'webkit/webpage/load(_:)-32ngj'],
    ['View/fullScreenCover(item:onDismiss:content:)', 'swiftui/view/fullscreencover(item:ondismiss:content:)'],
    ['Tab bars', 'human-interface-guidelines/tab-bars'],
    ['ScrollView', 'swiftui/scrollview'], // a type, by its capital: a web view has a scrollView
  ])('finds %s', (name, address) => {
    expect(addressOf(smallMap, name)).toContain(address);
  });

  it('never picks between pages of one name', () => {
    expect(() => addressOf(smallMap, 'fullScreenCover')).toThrow('2 pages are named "fullScreenCover"');
    expect(() => addressOf(smallMap, 'scrollView')).toThrow('2 pages are named "scrollView"');
  });

  it('says when no page has the name', () => {
    expect(() => addressOf(smallMap, 'nosuchthing')).toThrow('No page is named "nosuchthing"');
  });
});

describe('pagesLike', () => {
  it('names the page a wrong framework or an old hash meant', () => {
    expect(pagesLike(smallMap, 'https://developer.apple.com/documentation/swiftui/requestreviewaction')).toContain('storekit/requestreviewaction');
    expect(pagesLike(smallMap, 'https://developer.apple.com/documentation/webkit/webpage/load(_:)-9xvbt')).toContain('load(_:)-32ngj');
  });

  it('puts the page whose address is most like it first', () => {
    const [first] = pagesLike(smallMap, 'https://developer.apple.com/documentation/swiftui/view/fullscreencover(ispresented:ondismiss:content:)').split('\n');
    expect(first).toContain('swiftui/view/fullscreencover(item:ondismiss:content:)');
  });
});
