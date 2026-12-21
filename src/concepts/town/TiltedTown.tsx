import { memo } from 'react';

import { routeInk, type Look } from '@/components/product/ios/inks';
import { mix, toPath, type Point } from '@/town/geometry';
import { see, sizeAt } from '@/town/tilt';
import { buildTown, TILTED_EXTENT, type StreetKind } from '@/town/town';

import { walkKeys, walks, type WalkKey } from './walks';

const SCREEN = { width: 393, height: 852 } as const;

const ink = {
  day: {
    ground: '#E4EBF3',
    far: '#F3F7FB',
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
    far: '#071C3B',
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

const onScreen = ([x, y]: Point, margin = 40) =>
  x > -margin && x < SCREEN.width + margin && y > -margin && y < SCREEN.height + margin;

type Layer = { size: number; paths: Record<StreetKind | 'lit', string> };
type Houses = { roofs: string; fronts: string; sides: string; windows: string };

/** Everything about the scene that does not depend on the time of day. Worked out once. */
function layOut() {
  const town = buildTown(TILTED_EXTENT);
  const flat = (points: Point[], closed = false) =>
    toPath(
      points.map((point) => see(point).at),
      closed,
    );

  const pieces = town.streets.flatMap((street) =>
    street.line.slice(1).flatMap((end, index) => {
      const a = see(street.line[index]!);
      const b = see(end);
      if (!onScreen(a.at) && !onScreen(b.at)) return [];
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
    .filter(({ seen }) => onScreen(seen.at))
    .sort((a, b) => b.seen.depth - a.seen.depth);

  const houses: Houses[] = [];
  for (let first = 0; first < standing.length; first += HOUSES_AT_ONCE) {
    const group: Houses = { roofs: '', fronts: '', sides: '', windows: '' };
    for (const { corners, height, index } of standing.slice(first, first + HOUSES_AT_ONCE)) {
      const tall = height * 0.82;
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
        if (facesUs && index % 3 === 0) {
          const raise = (corner: number, share: number) => mix(base[corner]!, top[corner]!, share);
          const other = (edge + 1) % 4;
          group.windows += toPath([
            mix(raise(edge, 0.58), raise(other, 0.58), 0.18),
            mix(raise(edge, 0.58), raise(other, 0.58), 0.82),
          ]);
        }
      }
    }
    houses.push(group);
  }

  return {
    layers,
    houses,
    park: flat(town.park, true),
    pond: flat(town.pond, true),
    squares: town.squares
      .filter((square) => onScreen(see(square[0]!).at))
      .map((s) => flat(s, true)),
    canal: town.canal.slice(1).map((end, index) => {
      const a = see(town.canal[index]!);
      const b = see(end);
      return { d: toPath([a.at, b.at]), size: sizeAt((a.depth + b.depth) / 2) };
    }),
    trees: town.trees.map((tree) => see(tree, 4)),
  };
}

let scene: ReturnType<typeof layOut> | undefined;
const getScene = () => (scene ??= layOut());

const Scenery = memo(function Scenery({ look }: { look: Look }) {
  const { layers, houses, park, pond, squares, canal, trees } = getScene();
  const colour = ink[look];
  const night = look === 'night';
  const joined = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

  return (
    <>
      <rect {...SCREEN} fill={colour.ground} />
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
            {night && (
              // Square ends: round ones would overlap where two depths meet, and show.
              <g stroke="var(--lamp)" strokeLinecap="butt">
                <path d={paths.main} strokeWidth={24 * size} strokeOpacity={0.06} />
                <path d={paths.main} strokeWidth={10 * size} strokeOpacity={0.16} />
                <path d={paths.main} strokeWidth={5 * size} strokeOpacity={0.3} />
                <path d={paths.lit} strokeWidth={3 * size} strokeOpacity={0.14} />
              </g>
            )}
          </g>
        ))}
      </g>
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
            strokeOpacity={night ? 0.75 : 0.5}
            strokeDasharray="1.4 2.6"
          />
          <path d={group.roofs} fill={colour.roof} />
        </g>
      ))}
    </>
  );
});

const routePaths = Object.fromEntries(
  walkKeys.map((key) => [key, toPath(walks[key].line.map((point) => see(point).at))]),
) as Record<WalkKey, string>;

/** The town from a camera that leans over it, with the routes laid on top. */
export function TiltedTown({ look, active }: { look: Look; active: WalkKey }) {
  const routes = routeInk[look];
  const colour = ink[look];
  return (
    <svg
      viewBox={`0 0 ${SCREEN.width} ${SCREEN.height}`}
      {...SCREEN}
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0 }}
    >
      <defs>
        <linearGradient id={`tilt-far-${look}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={colour.far} />
          <stop offset="0.35" stopColor={colour.far} stopOpacity="0.82" />
          <stop offset="1" stopColor={colour.far} stopOpacity="0" />
        </linearGradient>
      </defs>
      <Scenery look={look} />
      <g className="ios-route" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {walkKeys
          .filter((key) => key !== active)
          .map((key) => (
            <path
              key={key}
              d={routePaths[key]}
              stroke={routes[key].line}
              strokeWidth={3.5}
              strokeOpacity={0.55}
            />
          ))}
        <path
          d={routePaths[active]}
          stroke={routes[active].line}
          strokeWidth={26}
          strokeOpacity={0.12}
        />
        <path
          d={routePaths[active]}
          stroke={routes[active].line}
          strokeWidth={15}
          strokeOpacity={0.22}
        />
        <path
          d={routePaths[active]}
          stroke={look === 'night' ? '#062B2A' : routes[active].edge}
          strokeWidth={9.5}
        />
        <path d={routePaths[active]} stroke={routes[active].line} strokeWidth={7} />
        <path
          d={routePaths[active]}
          stroke="#FFFFFF"
          strokeWidth={1.8}
          strokeOpacity={look === 'night' ? 0.75 : 0.6}
        />
      </g>
      <rect width={SCREEN.width} height={250} fill={`url(#tilt-far-${look})`} />
    </svg>
  );
}
