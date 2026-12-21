import { memo, useId, type ReactNode } from 'react';

import type { Look } from '@/components/product/ios/inks';
import { fillet, toPath, type Point } from '@/town/geometry';
import { cornerId, type Street } from '@/town/town';

import { mapInk } from './palette';
import { town } from './walks';

/** The piece of the town a phone can ever show, in town units. */
const VIEW = { x: -210, y: -370, width: 800, height: 1180 } as const;
const VIEW_BOX = `${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`;

const inView = ([x, y]: Point) =>
  x > VIEW.x - 30 &&
  x < VIEW.x + VIEW.width + 30 &&
  y > VIEW.y - 30 &&
  y < VIEW.y + VIEW.height + 30;

const drawStreets = (match: (street: Street) => boolean) =>
  town.streets
    .filter((street) => match(street) && street.line.some(inView))
    .map((street) => toPath(street.line))
    .join('');

const streets = {
  main: drawStreets(({ kind }) => kind === 'main'),
  local: drawStreets(({ kind }) => kind === 'local'),
  litMain: drawStreets(({ kind, lit }) => kind === 'main' && lit),
  litLocal: drawStreets(({ kind, lit }) => kind === 'local' && lit),
};
const buildings = town.buildings
  .filter(({ corners }) => inView(corners[0]))
  .map(({ corners }) => toPath(corners, true))
  .join('');
const park = toPath(fillet([...town.park, town.park[0]!], 3), true);
const parkPaths = town.parkPaths.map((path) => toPath(path)).join('');
const squares = town.squares.filter((square) => inView(square[0]!)).map((s) => toPath(s, true));
const trees = town.trees.map(([x, y]) => `M${x.toFixed(1)} ${y.toFixed(1)}h.01`).join('');

type StreetLabel = { name: string; along: 'across' | 'down'; at: number; from: number; to: number };

const streetLabels: StreetLabel[] = [
  { name: 'Station Road', along: 'across', at: 11, from: 12, to: 16 },
  { name: 'Albion Road', along: 'across', at: 4, from: -5, to: -1 },
  { name: 'Priory Road', along: 'down', at: 5, from: 13, to: 17 },
  { name: 'Market Street', along: 'down', at: 11, from: 13, to: 17 },
  { name: 'Canal Road', along: 'across', at: -3, from: 6, to: 10 },
  { name: 'Fairfield Road', along: 'across', at: 18, from: 0, to: 5 },
  { name: 'Foundry Street', along: 'down', at: -2, from: 5, to: 9 },
  { name: 'Orchard Road', along: 'across', at: 1, from: 6, to: 10 },
  { name: 'Weaver Street', along: 'across', at: 14, from: 1, to: 5 },
  { name: 'Bridge Road', along: 'down', at: 5, from: -2, to: 2 },
];

const labelLines = streetLabels.map((label) => {
  const line: Point[] = [];
  for (let index = label.from; index <= label.to; index += 1) {
    const id = label.along === 'across' ? cornerId(index, label.at) : cornerId(label.at, index);
    const corner = town.corners.get(id);
    if (corner) line.push(corner);
  }
  return { name: label.name, d: toPath(fillet(line, 20)) };
});

type Place = { name: string; at: Point; tone: 'transit' | 'shop' | 'civic'; glyph: ReactNode };

const cornerPoint = (i: number, j: number, dx = 0, dy = 0): Point => {
  const corner = town.corners.get(cornerId(i, j)) ?? [0, 0];
  return [corner[0] + dx, corner[1] + dy];
};

const places: Place[] = [
  {
    name: 'Eastgate',
    at: cornerPoint(9, 12, 4, 14),
    tone: 'transit',
    glyph: (
      <path d="M-2.6-3.4h5.2a1 1 0 0 1 1 1v3.8a1 1 0 0 1-1 1h-5.2a1 1 0 0 1-1-1v-3.8a1 1 0 0 1 1-1Zm-.2 1.1v2h5.6v-2ZM-2 3.9l1-1.2h2l1 1.2Z" />
    ),
  },
  {
    name: 'Night Pharmacy',
    at: cornerPoint(7, 2, 6, -9),
    tone: 'civic',
    glyph: <path d="M-1-3.2h2v2.2h2.2v2H1v2.2h-2V1h-2.2v-2H-1Z" />,
  },
  {
    name: 'Corner Shop',
    at: cornerPoint(3, 13, -4, 4),
    tone: 'shop',
    glyph: (
      <path d="M-2.8-1.4h5.6l-.5 4.2a.7.7 0 0 1-.7.6h-3.2a.7.7 0 0 1-.7-.6ZM-1.5-1.4v-.4a1.5 1.5 0 0 1 3 0v.4h-.8v-.4a.7.7 0 0 0-1.4 0v.4Z" />
    ),
  },
  {
    name: 'Market Hall',
    at: cornerPoint(13, 7, -6, 6),
    tone: 'shop',
    glyph: (
      <path d="M-3.2-2.8h6.4l.4 2a1.1 1.1 0 0 1-1 .9v2.9h-5.2V.1a1.1 1.1 0 0 1-1-.9Zm2 3.6v1.3h2.4V.8Z" />
    ),
  },
  {
    name: 'St Anne’s School',
    at: cornerPoint(-3, 7, -4, 4),
    tone: 'civic',
    glyph: (
      <path d="M0-3 4-1.1 0 .8-4-1.1ZM-2.4.7 0 1.9 2.4.7v1.5C1.8 2.9 1 3.2 0 3.2S-1.8 2.9-2.4 2.2Z" />
    ),
  },
];

const placeInk: Record<Look, Record<Place['tone'], string>> = {
  day: { transit: '#3E78C9', shop: '#D98A2B', civic: '#7C8FAE' },
  night: { transit: '#5F92DE', shop: '#C98F47', civic: '#5F789F' },
};

export type TownMapProps = {
  look: Look;
  /** Lights the streets that are recorded as lit. */
  lamps?: boolean;
  /** Drawn over the streets and under the names. */
  children?: ReactNode;
  className?: string;
};

const Ground = memo(function Ground({ look, lamps }: { look: Look; lamps: boolean }) {
  const ink = mapInk[look];
  return (
    <>
      <rect {...VIEW} fill={ink.ground} />
      <path d={buildings} fill={ink.building} stroke={ink.buildingEdge} strokeWidth={0.4} />
      <path d={park} fill={ink.park} />
      {squares.map((d) => (
        <path key={d} d={d} fill={ink.park} />
      ))}
      <path d={parkPaths} fill="none" stroke={ink.path} strokeWidth={1.5} />
      <path d={toPath(town.pond, true)} fill={ink.water} />
      <path d={trees} stroke={ink.tree} strokeWidth={6} strokeLinecap="round" />
      <path d={toPath(town.canal)} fill="none" stroke={ink.water} strokeWidth={16} />

      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={streets.local} stroke={ink.roadEdge} strokeWidth={5.4} />
        <path d={streets.main} stroke={ink.roadEdge} strokeWidth={9.6} />
        <path d={streets.local} stroke={ink.road} strokeWidth={4.2} />
        <path d={streets.main} stroke={ink.road} strokeWidth={8.2} />
        {lamps && (
          // Light as stacked strokes, and lamps as the dots of a dashed line: no filters.
          <g stroke="var(--lamp)" data-lamps>
            <path d={streets.litLocal} strokeWidth={9} strokeOpacity={0.05} />
            <path d={streets.litLocal} strokeWidth={3.6} strokeOpacity={0.13} />
            <path d={streets.litMain} strokeWidth={28} strokeOpacity={0.06} />
            <path d={streets.litMain} strokeWidth={15} strokeOpacity={0.1} />
            <path d={streets.litMain} strokeWidth={7} strokeOpacity={0.3} />
            <path
              d={streets.litMain}
              strokeWidth={1.7}
              strokeOpacity={0.95}
              strokeDasharray="0 9.2"
            />
            <path
              d={streets.litLocal}
              strokeWidth={1.2}
              strokeOpacity={0.6}
              strokeDasharray="0 13"
            />
          </g>
        )}
      </g>
    </>
  );
});

const Names = memo(function Names({ look, id }: { look: Look; id: string }) {
  const ink = mapInk[look];
  const halo = {
    paintOrder: 'stroke' as const,
    stroke: ink.labelHalo,
    strokeWidth: 2.6,
    strokeLinejoin: 'round' as const,
  };
  return (
    <g className="ios-map-names" fill={ink.label}>
      {labelLines.map((label, index) => (
        <g key={label.name}>
          <path id={`${id}-${index}`} d={label.d} fill="none" />
          <text fontSize={8} fontWeight={600} dy={2.8} {...halo}>
            <textPath href={`#${id}-${index}`} startOffset="50%" textAnchor="middle">
              {label.name}
            </textPath>
          </text>
        </g>
      ))}
      <text
        transform={`translate(${cornerPoint(3, 8, 6, -4).join(' ')})`}
        fontSize={9.5}
        fontWeight={650}
        textAnchor="middle"
        fill={ink.parkLabel}
        {...halo}
        stroke={ink.park}
      >
        <tspan x={0}>Meadow</tspan>
        <tspan x={0} dy={10.5}>
          Park
        </tspan>
      </text>
      {places.map((place) => (
        <g key={place.name} transform={`translate(${place.at.join(' ')})`}>
          <circle
            r={6.8}
            fill={placeInk[look][place.tone]}
            stroke={ink.labelHalo}
            strokeWidth={1}
          />
          <g fill="#FFFFFF">{place.glyph}</g>
          <text
            y={15.5}
            fontSize={7.6}
            fontWeight={600}
            textAnchor="middle"
            fill={ink.place}
            {...halo}
          >
            {place.name}
          </text>
        </g>
      ))}
    </g>
  );
});

/**
 * The town seen from straight above, at one unit to the iOS point.
 *
 * It fills whatever it is put in; a `Camera` places it. Streets, buildings and names
 * are drawn once and only move as one picture after that.
 */
export function TownMap({ look, lamps = look === 'night', children, className }: TownMapProps) {
  const id = useId().replace(/:/g, '');
  return (
    <svg
      viewBox={VIEW_BOX}
      width={VIEW.width}
      height={VIEW.height}
      className={className}
      aria-hidden="true"
      style={{ position: 'absolute', left: VIEW.x, top: VIEW.y, maxWidth: 'none' }}
    >
      <Ground look={look} lamps={lamps} />
      {children}
      <Names look={look} id={id} />
    </svg>
  );
}
