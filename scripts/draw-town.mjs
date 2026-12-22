/**
 * Draw the town on the app's map, and write down where the example walks cross it.
 *
 *   npm run draw:town
 *
 * Produces:
 *   src/assets/town/night-*.webp     the whole journey, for the route screen
 *   src/assets/town/walking-*.webp   the street ahead, for the walking screen
 *   src/data/townMap.ts              the walks, in each picture's own points
 *
 * Each picture is written at two widths, for two screen densities.
 *
 * Working the town out in the browser took about a second on a phone. The outputs are
 * committed, so this only needs running when something in `src/town/` or a walk changes;
 * `src/town/draw.test.ts` fails when the committed walks no longer match.
 *
 * As with `generate-og-image.mjs`, Playwright is only the renderer and is deliberately not
 * a dependency. Install it on demand:
 *
 *   npm i -D playwright && npx playwright install chromium
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { chromium } from 'playwright';
import prettier from 'prettier';
import { createServer } from 'vite';

const QUALITY = 0.72;

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const assets = path.join(root, 'src/assets/town');
const dataFile = path.join(root, 'src/data/townMap.ts');
mkdirSync(assets, { recursive: true });

const vite = await createServer({
  root,
  appType: 'custom',
  logLevel: 'error',
  server: { middlewareMode: true },
});
const browser = await chromium.launch();

try {
  const { drawWalks, pictures } = await vite.ssrLoadModule('/src/town/draw.tsx');

  const { frame, start, home, walks, walking } = drawWalks();
  const source = `import type { RouteKey } from './city';

/**
 * Where the example walks cross the pictures of the town, in each picture's own points.
 *
 * Written by \`npm run draw:town\`. Change \`src/town/\` and run it again, not this file.
 */
export type MapPoint = readonly [x: number, y: number];

export type WalkOnMap = {
  /** The line, as path data. */
  d: string;
  /** The street under each stretch, and the middle of it. */
  stretches: ReadonlyArray<{ street: string; at: MapPoint }>;
};

// The route screen: the whole journey.
export const townFrame = ${JSON.stringify(frame)} as const;
export const startOnMap: MapPoint = ${JSON.stringify(start)};
export const homeOnMap: MapPoint = ${JSON.stringify(home)};

export const walksOnMap: Record<RouteKey, WalkOnMap> = ${JSON.stringify(walks)};

/** The walking screen: on the safest walk, a little short of its first turn. */
export const walkingView = ${JSON.stringify(walking)} as const;
`;
  const options = await prettier.resolveConfig(dataFile);
  writeFileSync(dataFile, await prettier.format(source, { ...options, filepath: dataFile }));
  console.log('wrote src/data/townMap.ts');

  for (const { name, frame, widths, svg } of pictures) {
    for (const width of widths) {
      const page = await browser.newPage({
        viewport: { width: frame.width, height: frame.height },
        deviceScaleFactor: width / frame.width,
      });
      await page.setContent(`<!doctype html><body style="margin:0">${svg()}</body>`);
      const png = (await page.screenshot()).toString('base64');
      const webp = await page.evaluate(
        async ({ png, quality }) => {
          const image = new Image();
          image.src = `data:image/png;base64,${png}`;
          await image.decode();
          const canvas = document.createElement('canvas');
          canvas.width = image.naturalWidth;
          canvas.height = image.naturalHeight;
          canvas.getContext('2d').drawImage(image, 0, 0);
          return canvas.toDataURL('image/webp', quality).split(',')[1];
        },
        { png, quality: QUALITY },
      );
      const bytes = Buffer.from(webp, 'base64');
      const file = `${name}-${width}.webp`;
      writeFileSync(path.join(assets, file), bytes);
      console.log(`wrote src/assets/town/${file} (${Math.round(bytes.length / 1024)} kB)`);
      await page.close();
    }
  }
} finally {
  await browser.close();
  await vite.close();
}
