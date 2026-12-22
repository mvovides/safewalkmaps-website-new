import { renderToStaticMarkup } from 'react-dom/server';

import type { RouteKey } from '@/data/city';

import { alongTo, pointAt, simplify, slice, toPath, type Point } from './geometry';
import { Scenery, type Frame } from './Scenery';
import { headingAlong, makeCamera, overview, type Camera } from './tilt';
import { cornerId, type Extent } from './town';
import { home, laidWalks, start, town, turns, UNITS_PER_KM } from './walkLines';

/**
 * What `scripts/draw-town.mjs` asks for: the pictures of the town, and where the example
 * walks run across them. None of this is ever loaded by the site.
 */

/** Far enough out that the edge of the town is never in a picture. */
const EXTENT: Extent = { i: [-24, 62], j: [-54, 26] };

/** The colour of the app's screen, which the foot of each picture runs out into. */
const SCREEN_GROUND = '#0A1D3C';

const round = (value: number) => Math.round(value * 10) / 10;
const placeWith =
  ({ see }: Camera) =>
  (point: Point): Point => {
    const [x, y] = see(point).at;
    return [round(x), round(y)];
  };
const lineWith = (camera: Camera, line: Point[]) =>
  toPath(simplify(line.map(placeWith(camera)), 0.12));

// ---- The route screen ------------------------------------------------------------------

/** Everything the route screen's map can bring into view, with the sheet low or high. */
export const FRAME: Frame = { x: -75, y: -5, width: 500, height: 780 };

const place = placeWith(overview);

// ---- The walking screen ----------------------------------------------------------------

/** Where the walker is: on the safest walk, a little short of its first turn. */
const TURN_AHEAD_KM = 0.12;

const walk = laidWalks.safer;
const turnAt = alongTo(walk.line, town.corners.get(cornerId(...turns.safer[1]!))!);
const walked = turnAt - TURN_AHEAD_KM * UNITS_PER_KM;
const here = pointAt(walk.line, walked);
const direction = (along: number): Point => {
  const [a, b] = [pointAt(walk.line, along - 4), pointAt(walk.line, along + 4)];
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
};
/** Mostly the way the walker faces, turned a little towards the street after the turn. */
const TURN_LEAN = 0.35;
const [now, next] = [direction(walked), direction(turnAt + 30)];
const facing: Point = [
  now[0] * (1 - TURN_LEAN) + next[0] * TURN_LEAN,
  now[1] * (1 - TURN_LEAN) + next[1] * TURN_LEAN,
];

/** Close in and steeper, looking down the street the walker is on, as walking directions do. */
export const walkingCamera = makeCamera({
  target: here,
  screen: [214, 580],
  pitch: 0.92,
  heading: headingAlong(facing),
  distance: 520,
  scale: 2.5,
});

export const WALKING_FRAME: Frame = { x: 0, y: 0, width: 393, height: 852 };

const placeWalking = placeWith(walkingCamera);

// ---- Pictures --------------------------------------------------------------------------

export type Picture = {
  /** The start of each file's name in `src/assets/town/`. */
  name: string;
  frame: Frame;
  /** Pixels across, one file each. */
  widths: number[];
  svg: () => string;
};

function drawPicture(camera: Camera, frame: Frame, fade: number): string {
  const { x, y, width, height } = frame;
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
          <stop offset="0" stopColor={SCREEN_GROUND} stopOpacity="0" />
          <stop offset="1" stopColor={SCREEN_GROUND} />
        </linearGradient>
      </defs>
      <Scenery look="night" camera={camera} frame={frame} extent={EXTENT} lamplight />
      <rect x={x} y={y + height - fade} width={width} height={fade} fill="url(#foot)" />
    </svg>,
  );
}

export const pictures: Picture[] = [
  {
    name: 'night',
    frame: FRAME,
    widths: [740, 1100],
    // The foot of it is always behind the sheet.
    svg: () => drawPicture(overview, FRAME, 100),
  },
  {
    name: 'walking',
    frame: WALKING_FRAME,
    widths: [560, 800],
    svg: () => drawPicture(walkingCamera, WALKING_FRAME, 220),
  },
];

// ---- Plain values for the site ---------------------------------------------------------

const onMap = (key: RouteKey) => ({
  d: lineWith(overview, laidWalks[key].line),
  stretches: laidWalks[key].stretches.map(({ street, middle }) => ({ street, at: place(middle) })),
});

function facingOnScreen() {
  const [x, y] = placeWalking(here);
  const [aheadX, aheadY] = placeWalking(pointAt(walk.line, walked + 6));
  return Math.round((Math.atan2(aheadX - x, y - aheadY) * 180) / Math.PI);
}

const kilometres = (units: number) => Math.round((units / UNITS_PER_KM) * 10) / 10;

/** Everything the site needs to know about the pictures, as plain values. */
export const drawWalks = () => ({
  frame: FRAME,
  start: place(start),
  home: place(home),
  walks: { fastest: onMap('fastest'), balanced: onMap('balanced'), safer: onMap('safer') },
  walking: {
    frame: WALKING_FRAME,
    here: placeWalking(here),
    /** Degrees clockwise from straight up the screen: the way the walker is going. */
    facing: facingOnScreen(),
    behind: lineWith(walkingCamera, slice(walk.line, 0, walked)),
    ahead: lineWith(walkingCamera, slice(walk.line, walked, walk.length)),
    home: placeWalking(home),
    metresToTurn: Math.round(((turnAt - walked) / UNITS_PER_KM) * 100) * 10,
    kmToGo: kilometres(walk.length - walked),
    /** The street after the turn. */
    nextStreet: walk.stretches.find(({ middle }) => alongTo(walk.line, middle) > turnAt)!.street,
  },
});
