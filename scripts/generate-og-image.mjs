/**
 * Regenerate the static brand rasters in `public/` from the SVG sources.
 *
 *   node scripts/generate-og-image.mjs
 *
 * Produces:
 *   public/og-image.png        1200 × 630 social preview
 *   public/apple-touch-icon.png  180 × 180
 *   public/icon-192.png / icon-512.png   PWA manifest icons
 *   public/favicon.ico         16, 32 and 48 px in one file, drawn from public/favicon.svg
 *
 * The outputs are committed, so this only needs running when the brand assets
 * or the social-preview layout change.
 *
 * Playwright is used purely as a renderer and is deliberately NOT a dependency
 * of this project — installing it just to redraw four static files would be a
 * poor trade. Install it on demand:
 *
 *   npm i -D playwright && npx playwright install chromium
 */
import { chromium } from 'playwright';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const publicDir = path.join(root, 'public');

mkdirSync(publicDir, { recursive: true });

const iconSvg = readFileSync(path.join(publicDir, 'icon.svg'), 'utf8');

/** The mark on a white plate — what iOS and Android expect for an app icon. */
function iconPage(size) {
  return `<!doctype html><meta charset="utf-8">
<style>
  html,body{margin:0;width:${size}px;height:${size}px;background:#fff}
  .wrap{width:${size}px;height:${size}px;display:grid;place-items:center}
  svg{width:${Math.round(size * 0.78)}px;height:${Math.round(size * 0.78)}px}
</style>
<div class="wrap">${iconSvg}</div>`;
}

const browser = await chromium.launch();

try {
  // --- Social preview -------------------------------------------------------
  const ogPage = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
  });
  await ogPage.goto(`file://${path.join(here, 'og-template.html').replace(/\\/g, '/')}`, {
    waitUntil: 'networkidle',
  });
  await ogPage.evaluate(() => document.fonts.ready);
  await ogPage.screenshot({ path: path.join(publicDir, 'og-image.png') });
  console.log('wrote public/og-image.png');
  await ogPage.close();

  // --- Icons ---------------------------------------------------------------
  const sizes = [
    { size: 180, file: 'apple-touch-icon.png' },
    { size: 192, file: 'icon-192.png' },
    { size: 512, file: 'icon-512.png' },
  ];

  for (const { size, file } of sizes) {
    const page = await browser.newPage({
      viewport: { width: size, height: size },
      deviceScaleFactor: 1,
    });
    await page.setContent(iconPage(size), { waitUntil: 'load' });
    await page.screenshot({ path: path.join(publicDir, file) });
    await page.close();
    console.log(`wrote public/${file}`);
  }

  // --- favicon.ico ----------------------------------------------------------
  // One file holding three sizes, so each place that asks for an icon (a tab, a
  // bookmark, a search result, which wants a multiple of 48) gets one drawn for it.
  // The ICO container accepts PNG payloads directly, so the images are wrapped in a
  // directory rather than pulling in an encoder. They come from favicon.svg, not
  // icon.svg: the walking figure does not survive at this size.
  const faviconSvg = readFileSync(path.join(publicDir, 'favicon.svg'), 'utf8');
  const faviconSizes = [16, 32, 48];
  const images = [];
  for (const size of faviconSizes) {
    const page = await browser.newPage({
      viewport: { width: size, height: size },
      deviceScaleFactor: 1,
    });
    await page.setContent(
      `<!doctype html><style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${faviconSvg}`,
      { waitUntil: 'load' },
    );
    images.push(await page.screenshot({ omitBackground: true }));
    await page.close();
  }

  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(images.length, 4);
  let offset = header.length + 16 * images.length;
  const entries = images.map((png, i) => {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(faviconSizes[i], 0); // width
    entry.writeUInt8(faviconSizes[i], 1); // height
    entry.writeUInt8(0, 2); // palette size
    entry.writeUInt8(0, 3); // reserved
    entry.writeUInt16LE(1, 4); // colour planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(png.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += png.length;
    return entry;
  });
  writeFileSync(path.join(publicDir, 'favicon.ico'), Buffer.concat([header, ...entries, ...images]));
  console.log('wrote public/favicon.ico');
} finally {
  await browser.close();
}
