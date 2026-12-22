import { renderToStaticMarkup } from 'react-dom/server';

import type { RouteKey } from '@/data/city';

import { simplify, toPath, type Point } from './geometry';
import { Scenery, type Frame } from './Scenery';
import { overview } from './tilt';
import type { Extent } from './town';
import { home, laidWalks, start } from './walkLines';

/**
 * What `scripts/draw-town.mjs` asks for: the picture of the town, and where the example
 * walks run across it. None of this is ever loaded by the site.
 */

/** Everything the phone's map can bring into view, with the sheet low or high. */
export const FRAME: Frame = { x: -75, y: -5, width: 500, height: 780 };

/** Far enough out that the edge of the town is never in the picture. */
const EXTENT: Extent = { i: [-24, 62], j: [-54, 26] };

/** The foot of the picture is always behind the sheet, so it runs out into the screen's own colour. */
const FADE = { height: 100, to: '#0A1D3C' } as const;

export function drawTown(): string {
  const { x, y, width, height } = FRAME;
  return renderToStaticMarkup(
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`${x} ${y} ${width} ${height}`}
      width={width}
      height={height}
      style={{ display: 'block' }}
    >
      <defs>
        <linearGradient id="foot" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={FADE.to} stopOpacity="0" />
          <stop offset="1" stopColor={FADE.to} />
        </linearGradient>
      </defs>
      <Scenery look="night" camera={overview} frame={FRAME} extent={EXTENT} lamplight />
      <rect
        x={x}
        y={y + height - FADE.height}
        width={width}
        height={FADE.height}
        fill="url(#foot)"
      />
    </svg>,
  );
}

const round = (value: number) => Math.round(value * 10) / 10;
const place = (point: Point): Point => {
  const [x, y] = overview.see(point).at;
  return [round(x), round(y)];
};

const onMap = (key: RouteKey) => ({
  d: toPath(simplify(laidWalks[key].line.map(place), 0.12)),
  stretches: laidWalks[key].stretches.map(({ street, middle }) => ({ street, at: place(middle) })),
});

/** Everything the site needs to know about the picture, as plain values. */
export const drawWalks = () => ({
  frame: FRAME,
  start: place(start),
  home: place(home),
  walks: { fastest: onMap('fastest'), balanced: onMap('balanced'), safer: onMap('safer') },
});
