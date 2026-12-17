import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';

import type { Plugin } from 'vite';

import { faqSchema } from '../src/data/faq';
import { notFoundMeta, pageMeta, type PageMeta } from '../src/data/pageMeta';
import { ROUTES } from '../src/data/routes';

/** The address written in index.html, the sitemap and robots.txt. */
const WRITTEN_ORIGIN = 'https://safewalkmaps.com';

const escapeHtml = (text: string) =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');

/** Replaces exactly one match, and stops the build if the tag is not there. */
function swap(html: string, pattern: RegExp, replacement: string): string {
  if (!pattern.test(html)) throw new Error(`index.html has nothing matching ${pattern}`);
  return html.replace(pattern, () => replacement);
}

const metaTag = (kind: 'name' | 'property', key: string) =>
  new RegExp(`<meta\\s+${kind}="${key}"\\s+content="[^"]*"\\s*/?>`);

type Page = PageMeta & { path: string; noindex?: boolean; schema?: object };

/** index.html with one page's title, description and address in its head. */
export function htmlForPage(html: string, page: Page): string {
  const title = escapeHtml(page.title);
  const description = escapeHtml(page.description);
  const url = `${WRITTEN_ORIGIN}${page.path}`;

  let out = swap(html, /<title>[^<]*<\/title>/, `<title>${title}</title>`);
  out = swap(
    out,
    /<link rel="canonical" href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${url}" />`,
  );
  for (const [kind, key, value] of [
    ['name', 'description', description],
    ['property', 'og:url', url],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['name', 'twitter:title', title],
    ['name', 'twitter:description', description],
  ] as const) {
    out = swap(out, metaTag(kind, key), `<meta ${kind}="${key}" content="${value}" />`);
  }
  if (page.noindex) {
    out = swap(out, metaTag('name', 'robots'), '<meta name="robots" content="noindex, follow" />');
  }
  if (page.schema) {
    const json = JSON.stringify(page.schema).replaceAll('<', '\\u003c');
    out = swap(
      out,
      /<\/head>/,
      `<script type="application/ld+json" data-faq-schema>${json}</script>\n  </head>`,
    );
  }
  return out;
}

/**
 * Gives every page an HTML file of its own.
 *
 * The site is rendered in the browser, so one index.html used to answer for
 * every address, and every shared link previewed as the home page. After the
 * build this writes `features/index.html` and the rest, the same file with that
 * page's head, plus a `404.html` the host can serve with a real 404 status.
 *
 * It also points everything at VITE_SITE_URL, so one setting moves the site.
 */
export function pageHtml(): Plugin {
  let outDir = '';
  let origin = WRITTEN_ORIGIN;

  return {
    name: 'safewalkmaps:page-html',
    apply: (_, { command, mode }) => command === 'build' && mode !== 'playground',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
      const configured: unknown = config.env.VITE_SITE_URL;
      if (typeof configured === 'string' && configured.trim()) {
        origin = configured.trim().replace(/\/+$/, '');
      }
    },
    async writeBundle() {
      const relocate = (text: string) => text.replaceAll(WRITTEN_ORIGIN, origin);
      const write = async (file: string, text: string) => {
        const path = join(outDir, file);
        await mkdir(dirname(path), { recursive: true });
        await writeFile(path, relocate(text));
      };
      const template = await readFile(join(outDir, 'index.html'), 'utf8');

      for (const route of ROUTES) {
        const html = htmlForPage(template, {
          ...pageMeta[route],
          path: route,
          schema: route === '/faq' ? faqSchema() : undefined,
        });
        await write(join(route, 'index.html'), html);
      }
      await write(
        '404.html',
        htmlForPage(template, { ...notFoundMeta, path: '/404', noindex: true }),
      );

      for (const file of ['sitemap.xml', 'robots.txt']) {
        await write(file, await readFile(join(outDir, file), 'utf8'));
      }
    },
  };
}
