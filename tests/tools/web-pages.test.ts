import { describe, expect, it } from 'vitest';

import { formatWebPage } from '../../src/tools/web-pages.js';

const GUIDELINES = 'https://developer.apple.com/app-store/review/guidelines/';
const page = (body: string): string => `<html><body><nav>Menu</nav>${body}</body></html>`;

describe('formatWebPage', () => {
  it('reads the article, or the main part of a page without one, and never the menu', () => {
    const article = page('<main><p>Around</p><article><h1>Help</h1></article></main>');
    expect(formatWebPage(article, GUIDELINES)).toBe('# Help');
    const main = page('<main><h1>Subscriptions</h1><a href="/app-store/">More</a></main>');
    expect(formatWebPage(main, GUIDELINES)).toBe('# Subscriptions\n\n[More](https://developer.apple.com/app-store/)');
  });

  it('reads the one part an address names', () => {
    const html = page('<main><ul><li id="2.3.6">Rating</li><li id="2.3.7">Name</li></ul></main>');
    const part = formatWebPage(html, `${GUIDELINES}#2.3.7`);
    expect(part).toContain('Name');
    expect(part).not.toContain('Rating');
    expect(() => formatWebPage(html, `${GUIDELINES}#9.9`)).toThrow('has no part "9.9"');
  });

  it('reads the element around an empty anchor, where most guidelines have their number', () => {
    const html = page('<main><ul><li><span id="3.1.1"></span>Purchase</li><li id="subscriptions"><span id="3.1.2"></span>Subscriptions<ul><li>Seven days</li></ul></li></ul></main>');
    const part = formatWebPage(html, `${GUIDELINES}#3.1.2`);
    expect(part).toContain('Subscriptions');
    expect(part).toContain('Seven days');
    expect(part).not.toContain('Purchase');
  });

  it('reads the part an archive link names, whose mark has a name and no ID', () => {
    const guide = 'https://developer.apple.com/library/archive/documentation/Guide/index.html#//apple_ref/doc/uid';
    const html = page('<article><a name="//apple_ref/doc/uid/TP1-CH1"></a><h2>Requests</h2><section><a name="//apple_ref/doc/uid/TP1-CH1-SW4"></a><h3>Tokens</h3><p>Sign them</p></section></article>');
    expect(formatWebPage(html, `${guide}/TP1-CH1`)).toBe('## Requests\n\n### Tokens\n\nSign them');
    expect(formatWebPage(html, `${guide}/TP1-CH1-SW4`)).toBe('### Tokens\n\nSign them');
  });

  it('reads the whole page for a link to a heading, whose element holds the title alone', () => {
    const html = page('<main><h2 id="safety">Safety</h2><p>Kids</p></main>');
    expect(formatWebPage(html, `${GUIDELINES}#safety`)).toBe('## Safety\n\nKids');
  });

  it('fails on a page with no text, as a sign-in shows', () => {
    const html = page('<main></main>');
    expect(() => formatWebPage(html, 'https://developer.apple.com/account/')).toThrow('may need a sign-in');
  });
});
