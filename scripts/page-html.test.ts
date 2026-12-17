import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { pageMeta } from '../src/data/pageMeta';
import { ROUTES } from '../src/data/routes';

import { htmlForPage } from './page-html';

const template = readFileSync('index.html', 'utf8');
const content = (html: string, key: string) =>
  new RegExp(`(?:name|property)="${key}"\\s+content="([^"]*)"`).exec(html)?.[1];

describe('the HTML file of each page', () => {
  it.each(ROUTES)('carries its own title, description and address for %s', (route) => {
    const { title, description } = pageMeta[route];
    const html = htmlForPage(template, { title, description, path: route });

    expect(html).toContain(`<title>${title}</title>`);
    expect(html).toContain(`<link rel="canonical" href="https://safewalkmaps.com${route}" />`);
    expect(content(html, 'description')).toBe(description);
    for (const site of ['og', 'twitter']) {
      expect(content(html, `${site}:title`)).toBe(title);
      expect(content(html, `${site}:description`)).toBe(description);
    }
    expect(content(html, 'og:url')).toBe(`https://safewalkmaps.com${route}`);
    expect(html).toContain('<div id="root"></div>');
  });

  it('starts from a home page file that already says the same', () => {
    const { title, description } = pageMeta['/'];
    expect(template).toContain(`<title>${title}</title>`);
    expect(content(template, 'description')).toBe(description);
  });

  it('keeps the not-found page out of search results', () => {
    const html = htmlForPage(template, {
      title: 'x',
      description: 'y',
      path: '/404',
      noindex: true,
    });
    expect(content(html, 'robots')).toBe('noindex, follow');
  });

  it('cannot be broken out of by the text it is given', () => {
    const html = htmlForPage(template, {
      title: '</title><b>',
      description: '"><script>',
      path: '/faq',
      schema: { text: '</script>' },
    });
    expect(html).toContain('<title>&lt;/title&gt;&lt;b&gt;</title>');
    expect(content(html, 'description')).toBe('&quot;&gt;&lt;script&gt;');
    expect(html).toContain('{"text":"\\u003c/script>"}');
  });

  it('fails loudly if index.html loses a tag it fills in', () => {
    expect(() =>
      htmlForPage('<title>x</title>', { title: 'x', description: 'y', path: '/' }),
    ).toThrow(/nothing matching/);
  });
});

describe('the Vercel rewrites', () => {
  // Every other address is left to the 404 page, so a page missing here is a page gone.
  it('send every page to its own file', () => {
    const { rewrites } = JSON.parse(readFileSync('vercel.json', 'utf8')) as {
      rewrites: { source: string; destination: string }[];
    };
    const pages = /^\/:page\((.+)\)$/.exec(rewrites[0]?.source ?? '')?.[1]?.split('|');
    expect(pages?.map((page) => `/${page}`)).toEqual(ROUTES.filter((route) => route !== '/'));
    expect(rewrites[0]?.destination).toBe('/:page/index.html');
  });
});
