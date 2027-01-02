/**
 * Apple's web pages, which have no JSON behind them: App Store Connect and the other Help sites, the App Review
 * Guidelines, App Store and agreement pages, the documentation archive. A page's text is its article, or its main part.
 */
import { JSDOM } from 'jsdom';
import TurndownService from 'turndown';
import { tables } from 'turndown-plugin-gfm';

import { httpClient } from '../utils/http-client.js';

/** A web page without an article or a main part, or with nothing in it: a new layout, or a sign-in */
class WebPageLayoutError extends Error {}

/** A link to a part of a page that the page doesn't have */
class NoSuchPartError extends Error {}

/** Whether a node sits inside a table cell, where a Markdown row has to stay on one line */
function inTableCell(node: Node): boolean {
  for (let parent = node.parentNode; parent; parent = parent.parentNode) {
    if (parent.nodeName === 'TD' || parent.nodeName === 'TH') {
      return true;
    }
  }
  return false;
}

// Apple's table cells hold paragraphs, lists and figures; inside a cell they become one line
const turndown = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced', bulletListMarker: '-' })
  .remove(['script', 'link', 'style'])
  .use(tables)
  .addRule('blocksInTableCells', {
    filter: (node) => ['P', 'DIV', 'FIGURE', 'UL', 'OL', 'LI', 'BR'].includes(node.nodeName) && inTableCell(node),
    replacement: (content, node) => `${node.nodeName === 'LI' ? '• ' : ''}${content.trim()} `,
  });

/**
 * What a link to the part `id` of `page` shows: the element with that ID, or the one around it, as most guidelines carry
 * their number on an empty marker, and the archive's pages on an `<a name>`. A heading alone says too little, so its link
 * reads the page.
 */
function partOf(page: Element, id: string): Element | null {
  const quoted = JSON.stringify(id);
  const named = page.querySelector(`[id=${quoted}], a[name=${quoted}]`);
  const element = named?.textContent?.trim() ? named : named?.parentElement ?? null;
  return element?.matches('h1, h2, h3, h4, h5, h6') ? page : element;
}

/**
 * The page at `url` as Markdown, its links and pictures made full against the page's address; with a fragment
 * ("…/guidelines/#2.3.7"), only the part it names
 */
export async function fetchWebPage(url: string): Promise<string> {
  const { document } = new JSDOM(await httpClient.getText(url), { url }).window;
  const page = document.querySelector('article') ?? document.querySelector('main');
  if (!page) {
    throw new WebPageLayoutError(`${url} has no <article> or <main>`);
  }
  const part = decodeURIComponent(new URL(url).hash.slice(1));
  const content = part ? partOf(page, part) : page;
  if (!content) {
    throw new NoSuchPartError(`${url.split('#')[0]} has no part "${part}"`);
  }
  for (const link of content.querySelectorAll('a[href]')) {
    link.setAttribute('href', new URL(link.getAttribute('href') ?? '', url).href);
  }
  // Each screenshot comes twice, for the light and the dark theme; the page shows one
  for (const image of content.querySelectorAll('img.theme-dark-image')) {
    image.remove();
  }
  // An empty alt marks a decorative image, such as a device icon beside its screenshot sizes
  for (const image of content.querySelectorAll('img')) {
    if (image.getAttribute('alt')) {
      image.setAttribute('src', new URL(image.getAttribute('src') ?? '', url).href);
    } else {
      image.remove();
    }
  }
  const markdown = turndown.turndown(content.outerHTML).trim();
  if (!markdown) {
    throw new WebPageLayoutError(`${url} shows no text; it may need a sign-in`);
  }
  return markdown;
}
