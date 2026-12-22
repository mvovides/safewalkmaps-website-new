import { memo, useMemo } from 'react';

import type { Look } from '@/components/product/ios/inks';

import { distance, lengthOf, mix, pointAt, toPath, type Point } from './geometry';
import type { Camera, Seen } from './tilt';
import { buildTown, TILTED_EXTENT, type Extent, type StreetKind } from './town';

/** The colour of the street lamps, `--lamp` on the rest of the site. */
const LAMP = '#FFC873';

const ink = {
  day: {
    ground: '#E4EBF3',
    road: '#FFFFFF',
    park: '#C9E8D2',
    tree: '#8CCBA0',
    water: '#B4D6F0',
    roof: '#FBFDFF',
    front: '#D3DEEA',
    side: '#BECCDC',
    windows: '#9FB3CB',
  },
  night: {
    ground: '#081832',
    road: '#1C3966',
    park: '#0A2A33',
    tree: '#1A4A48',
    water: '#040C1C',
    roof: '#1E3F72',
    front: '#142E58',
    side: '#0D2145',
    windows: '#FFC873',
  },
} as const;

/** Draws near things after far ones, and lets each depth have its own line widths. */
const DEPTHS = 14;
const HOUSES_AT_ONCE = 45;

/**
 * How much of its height each building is drawn with. Lower than the town has them, so
 * that the lit streets behind a row of houses stay in sight from a camera that leans.
 */
const HEIGHT_SHOWN = 0.55;

/** In town units, of which there are about three to ten metres. */
const LAMP_GAP = 13;
const LAMP_REACH = 4.2;
const LAMP_HEIGHT = 4;

/** The part of the picture to draw, in the points of the screen the camera was set up for. */
export type Frame = { x: number; y: number; width: number; height: number };

/** Anything closer to the camera than this is behind it, or too close to draw. */
const NEAREST = 40;

/** How far outside the frame something may stand and still reach into it. */
const MARGIN = 40;

const isInside = ([x, y]: Point, frame: Frame) =>
  x > frame.x - MARGIN &&
  x < frame.x + frame.width + MARGIN &&
  y > frame.y - MARGIN &&
  y < frame.y + frame.height + MARGIN;

/** How plainly small things show at a distance: fully up close, hardly at all far off. */
const clarity = (size: number) => Math.min(1, Math.max(0.12, size * 1.5 - 0.6));

type Layer = { size: number; paths: Record<StreetKind | 'lit', string> };
type Houses = { size: number; roofs: string; fronts: string; sides: string; windows: string };

/** Everything about the scene that does not depend on the time of day. */
function layOut(frame: Frame, extent: Extent, { see, sizeAt }: Camera) {
  const town = buildTown(extent);
  const inView = ({ at, depth }: Seen) => depth > NEAREST && isInside(at, frame);
  /** A shape on the ground, or nothing if any of it is behind the camera. */
  const flat = (points: Point[], closed = false) => {
    const seen = points.map((point) => see(point));
    return seen.some(({ depth }) => depth <= NEAREST)
      ? ''
      : toPath(
          seen.map(({ at }) => at),
          closed,
        );
  };

  const pieces = town.streets.flatMap((street) =>
    street.line.slice(1).flatMap((end, index) => {
      const a = see(street.line[index]!);
      const b = see(end);
      if (a.depth <= NEAREST || b.depth <= NEAREST || (!inView(a) && !inView(b))) return [];
      return [{ depth: (a.depth + b.depth) / 2, d: toPath([a.at, b.at]), street }];
    }),
  );
  const nearest = Math.min(...pieces.map((piece) => piece.depth));
  const furthest = Math.max(...pieces.map((piece) => piece.depth));
  const step = (furthest - nearest) / DEPTHS;
  const layers = Array.from({ length: DEPTHS }, (_, index): Layer => {
    const from = furthest - step * (index + 1);
    const here = pieces.filter(
      ({ depth }) => depth >= from && (depth < from + step || index === 0),
    );
    const only = (match: (piece: (typeof pieces)[number]) => boolean) =>
      here
        .filter(match)
        .map((piece) => piece.d)
        .join('');
    return {
      size: sizeAt(from + step / 2),
      paths: {
        main: only(({ street }) => street.kind === 'main'),
        local: only(({ street }) => street.kind === 'local'),
        footpath: only(({ street }) => street.kind === 'footpath'),
        lit: only(({ street }) => street.lit && street.kind !== 'footpath'),
      },
    };
  });

  const standing = town.buildings
    .map((building, index) => {
      const middle = mix(building.corners[0], building.corners[2], 0.5);
      return { ...building, index, seen: see(middle) };
    })
    .filter(
      ({ corners, height, seen }) =>
        inView(seen) &&
        corners.every((corner) => see(corner, height * HEIGHT_SHOWN).depth > NEAREST),
    )
    .sort((a, b) => b.seen.depth - a.seen.depth);

  const houses: Houses[] = [];
  for (let first = 0; first < standing.length; first += HOUSES_AT_ONCE) {
    const row = standing.slice(first, first + HOUSES_AT_ONCE);
    const size = sizeAt(row[Math.floor(row.length / 2)]!.seen.depth);
    const group: Houses = { size, roofs: '', fronts: '', sides: '', windows: '' };
    for (const { corners, height, index } of row) {
      const tall = height * HEIGHT_SHOWN;
      const base = corners.map((corner) => see(corner).at);
      const top = corners.map((corner) => see(corner, tall).at);
      group.roofs += toPath(top, true);
      for (let edge = 0; edge < 4; edge += 1) {
        const a = base[edge]!;
        const b = base[(edge + 1) % 4]!;
        // Corners run clockwise on the screen, so a wall that runs leftwards faces us.
        if (a[0] <= b[0]) continue;
        const wall = toPath([a, b, top[(edge + 1) % 4]!, top[edge]!], true);
        const facesUs = Math.abs(a[0] - b[0]) > Math.abs(a[1] - b[1]) * 1.5;
        if (facesUs) group.fronts += wall;
        else group.sides += wall;
        const storeys = height > 17 ? [0.32, 0.56, 0.8] : index % 3 === 0 ? [0.58] : [];
        if (!facesUs) continue;
        for (const share of storeys) {
          const other = (edge + 1) % 4;
          const left = mix(base[edge]!, top[edge]!, share);
          const right = mix(base[other]!, top[other]!, share);
          group.windows += toPath([mix(left, right, 0.18), mix(left, right, 0.82)]);
        }
      }
    }
    houses.push(group);
  }

  // Street lamps stand along the main roads, a few metres up, on alternate sides.
  const lamps = town.streets
    .filter((street) => street.kind === 'main')
    .flatMap(({ line }) => {
      const length = lengthOf(line);
      const count = Math.max(1, Math.round(length / LAMP_GAP));
      return Array.from({ length: count }, (_, index) => {
        const along = ((index + 0.5) / count) * length;
        const [x, y] = pointAt(line, along);
        const [ahead, behind] = [pointAt(line, along + 1), pointAt(line, along - 1)];
        const span = distance(ahead, behind) || 1;
        const side = index % 2 ? LAMP_REACH : -LAMP_REACH;
        const foot: Point = [
          x - ((ahead[1] - behind[1]) / span) * side,
          y + ((ahead[0] - behind[0]) / span) * side,
        ];
        return see(foot, LAMP_HEIGHT);
      });
    })
    .filter(inView);

  return {
    layers,
    houses,
    lamps,
    park: flat(town.park, true),
    pond: flat(town.pond, true),
    squares: town.squares.filter((square) => inView(see(square[0]!))).map((s) => flat(s, true)),
    canal: town.canal.slice(1).flatMap((end, index) => {
      const a = see(town.canal[index]!);
      const b = see(end);
      if (a.depth <= NEAREST || b.depth <= NEAREST) return [];
      return [{ d: toPath([a.at, b.at]), size: sizeAt((a.depth + b.depth) / 2) }];
    }),
    trees: town.trees.map((tree) => see(tree, 4)).filter(inView),
  };
}

export type SceneryProps = {
  look: Look;
  camera: Camera;
  frame: Frame;
  extent?: Extent;
  /** Lamps and the light they spill. Slow to draw, so only the finished picture has them. */
  lamplight?: boolean;
};

/**
 * The town from a camera that leans over it: streets, water, trees and buildings, with
 * nothing of the app on top. Working it out takes a good part of a second, so the site
 * uses the picture that `scripts/draw-town.mjs` makes of it.
 */
export const Scenery = memo(function Scenery({
  look,
  camera,
  frame,
  extent = TILTED_EXTENT,
  lamplight = false,
}: SceneryProps) {
  const { sizeAt } = camera;
  const { layers, houses, lamps, park, pond, squares, canal, trees } = useMemo(
    () => layOut(frame, extent, camera),
    [frame, extent, camera],
  );
  const colour = ink[look];
  const night = look === 'night';
  const joined = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

  return (
    <>
      <rect {...frame} fill={colour.ground} />
      {squares.map((d) => (
        <path key={d} d={d} fill={colour.park} />
      ))}
      <path d={park} fill={colour.park} />
      <path d={pond} fill={colour.water} />
      <g {...joined} stroke={colour.water}>
        {canal.map(({ d, size }) => (
          <path key={d} d={d} strokeWidth={14 * size} />
        ))}
      </g>
      <g {...joined}>
        {layers.map(({ size, paths }, index) => (
          <g key={index}>
            <path d={paths.footpath} stroke={colour.tree} strokeWidth={1.6 * size} />
            <path d={paths.local} stroke={colour.road} strokeWidth={4 * size} />
            <path d={paths.main} stroke={colour.road} strokeWidth={8 * size} />
          </g>
        ))}
      </g>
      {night && (
        // Square ends: round ones would overlap where two depths meet, and show.
        <g fill="none" stroke={LAMP} strokeLinecap="butt" strokeLinejoin="round">
          {layers.map(({ size, paths }, index) => (
            <g key={index}>
              <path d={paths.main} strokeWidth={24 * size} strokeOpacity={0.06} />
              <path d={paths.main} strokeWidth={10 * size} strokeOpacity={0.16} />
              <path d={paths.main} strokeWidth={5 * size} strokeOpacity={0.3} />
              <path d={paths.lit} strokeWidth={3 * size} strokeOpacity={0.14} />
            </g>
          ))}
        </g>
      )}
      {lamplight && (
        <g fill={LAMP}>
          {lamps.map(({ at, depth }, index) => (
            <g key={index}>
              <circle cx={at[0]} cy={at[1]} r={5 * sizeAt(depth)} fillOpacity={0.16} />
              <circle cx={at[0]} cy={at[1]} r={1.15 * sizeAt(depth)} fill="#FFEBC4" />
            </g>
          ))}
        </g>
      )}
      <g fill={colour.tree}>
        {trees.map(({ at, depth }, index) => (
          <circle key={index} cx={at[0]} cy={at[1]} r={3.4 * sizeAt(depth)} />
        ))}
      </g>
      {houses.map((group, index) => (
        <g key={index}>
          <path d={group.sides} fill={colour.side} />
          <path d={group.fronts} fill={colour.front} />
          <path
            d={group.windows}
            fill="none"
            stroke={colour.windows}
            strokeWidth={night ? 1.3 : 1}
            strokeOpacity={(night ? 0.8 : 0.5) * clarity(group.size)}
            strokeDasharray="1.4 2.6"
          />
          <path d={group.roofs} fill={colour.roof} />
        </g>
      ))}
      {lamplight && (
        // What the lamps throw on to the walls and roofs beside them.
        <g style={{ mixBlendMode: 'screen' }} opacity={0.5}>
          <filter id="spill" filterUnits="userSpaceOnUse" {...frame}>
            <feGaussianBlur stdDeviation="7" />
          </filter>
          <g filter="url(#spill)" fill="none" stroke={LAMP} strokeLinecap="butt">
            {layers.map(({ size, paths }, index) => (
              <path
                key={index}
                d={paths.main}
                strokeWidth={9 * size}
                strokeOpacity={0.62 * clarity(size)}
              />
            ))}
          </g>
        </g>
      )}
    </>
  );
});
