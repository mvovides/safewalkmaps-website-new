import { curve, isNear, type Point } from './geometry';

/**
 * The town behind every concept.
 *
 * Fictional, and worked out from rules rather than traced: no map provider's data
 * or tiles are involved. A grid of streets with uneven gaps is bent by a few slow
 * waves, some streets are taken out so that others end in a T, and a canal, a park
 * and a diagonal high road are laid across it. Terraces then line the streets that
 * are left.
 *
 * Every choice is a function of a street's own number, not of a running random
 * sequence, so a larger piece of the town is the same town with more around it.
 *
 * One unit is one iOS point at the map's natural zoom.
 */

export type StreetKind = 'main' | 'local' | 'footpath';

export type Street = {
  /** The two corners it joins. */
  from: string;
  to: string;
  kind: StreetKind;
  /** Whether the council's records say it is lit, for the night map. */
  lit: boolean;
  line: Point[];
};

/** A building as its four corners on the ground, and how tall it stands. */
export type Building = { corners: [Point, Point, Point, Point]; height: number };

export type Town = {
  corners: Map<string, Point>;
  streets: Street[];
  buildings: Building[];
  park: Point[];
  parkPaths: Point[][];
  pond: Point[];
  squares: Point[][];
  trees: Point[];
  canal: Point[];
};

/** Street numbers, inclusive: `i` runs across the town and `j` runs down it. */
export type Extent = { i: [number, number]; j: [number, number] };

/** What a tilted camera needs: less to the sides, far more ahead. */
export const TILTED_EXTENT: Extent = { i: [-12, 36], j: [-34, 24] };

export const PHONE_EXTENT: Extent = { i: [-10, 22], j: [-14, 26] };

const MAIN_ACROSS = new Set([-9, -2, 5, 11, 18]);
const MAIN_DOWN = new Set([-10, -3, 4, 11, 18, 25]);

/** The park, in street numbers. The fastest route cuts across it. */
const PARK = { i: [0, 5], j: [4, 9] } as const;

/** Streets that slant through the grid, up and to the right, corner to corner. */
const SLANTS = [
  { i: 1, j: 21, steps: 19, kind: 'main', lit: true },
  { i: 6, j: 7, steps: 3, kind: 'local', lit: true },
] as const;

/** Streets the example routes use, which must not be among those taken out. */
const KEPT_ACROSS = new Set(['-1,11', '9,4', '10,4', '5,7']);
const KEPT_DOWN = new Set(['0,9', '0,10']);

/** A repeatable number from 0 to 1 for a pair of street numbers. */
function chance(i: number, j: number, salt: number): number {
  let value = Math.imul(i + 512, 374761393) ^ Math.imul(j + 512, 668265263);
  value = Math.imul(value ^ (salt * 2246822519), 3266489917);
  value ^= value >>> 13;
  value = Math.imul(value, 1274126177);
  return ((value ^ (value >>> 16)) >>> 0) / 4294967296;
}

export const cornerId = (i: number, j: number) => `${i},${j}`;

function gap(index: number, salt: number, mains: Set<number>): number {
  const wide = mains.has(index) || mains.has(index + 1) ? 4 : 0;
  return 21 + chance(index, 0, salt) * 13 + wide;
}

/** Distance of a street from the middle of the town, before the grid is bent. */
function offset(index: number, salt: number, mains: Set<number>): number {
  let total = 0;
  for (let step = 0; step < index; step += 1) total += gap(step, salt, mains);
  for (let step = -1; step >= index; step -= 1) total -= gap(step, salt, mains);
  return total;
}

const across = (i: number) => offset(i, 11, MAIN_ACROSS);
const down = (j: number) => offset(j, 23, MAIN_DOWN);

const TILT = -0.2;

/** Bends the grid, so no two streets run quite parallel. */
function bend(x: number, y: number): Point {
  const turnedX = x * Math.cos(TILT) - y * Math.sin(TILT);
  const turnedY = x * Math.sin(TILT) + y * Math.cos(TILT);
  return [
    turnedX + 24 * Math.sin(y / 128 + 1.1) + 7 * Math.sin((x + y) / 62),
    turnedY + 22 * Math.sin(x / 112 + 0.5) + 6 * Math.sin((y - x) / 58),
  ];
}

const SAMPLES = 4;

function bentLine(x1: number, y1: number, x2: number, y2: number): Point[] {
  return Array.from({ length: SAMPLES + 1 }, (_, step) => {
    const t = step / SAMPLES;
    return bend(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t);
  });
}

const insidePark = (i: number, j: number) =>
  i >= PARK.i[0] && i < PARK.i[1] && j >= PARK.j[0] && j < PARK.j[1];

const HALF_WIDTH: Record<StreetKind, number> = { main: 4.6, local: 2.6, footpath: 1 };
const PAVEMENT = 1.4;
const CANAL_HALF_WIDTH = 8;

export function buildTown(extent: Extent = PHONE_EXTENT): Town {
  const xs = new Map<number, number>();
  const ys = new Map<number, number>();
  for (let i = extent.i[0]; i <= extent.i[1] + 1; i += 1) xs.set(i, across(i));
  for (let j = extent.j[0]; j <= extent.j[1] + 1; j += 1) ys.set(j, down(j));
  const x = (i: number) => xs.get(i) ?? across(i);
  const y = (j: number) => ys.get(j) ?? down(j);

  const canal = curve(
    [
      [-420, 40],
      [-250, -10],
      [-120, -46],
      [0, -34],
      [96, -84],
      [170, -190],
      [310, -260],
      [520, -270],
      [760, -360],
    ],
    5,
  );

  const corners = new Map<string, Point>();
  for (let i = extent.i[0]; i <= extent.i[1]; i += 1) {
    for (let j = extent.j[0]; j <= extent.j[1]; j += 1) {
      corners.set(cornerId(i, j), bend(x(i), y(j)));
    }
  }

  const streets: Street[] = [];
  /** Which sides of each block have a street, for the terraces to face. */
  const sides = new Map<string, StreetKind>();

  const addStreet = (i: number, j: number, direction: 'across' | 'down') => {
    const goesAcross = direction === 'across';
    const main = goesAcross ? MAIN_DOWN.has(j) : MAIN_ACROSS.has(i);
    const inPark = goesAcross
      ? insidePark(i, j) && insidePark(i, j - 1)
      : insidePark(i, j) && insidePark(i - 1, j);
    if (inPark) return;

    const onPark = goesAcross
      ? insidePark(i, j) || insidePark(i, j - 1)
      : insidePark(i, j) || insidePark(i - 1, j);
    const kept = (goesAcross ? KEPT_ACROSS : KEPT_DOWN).has(cornerId(i, j));
    const removed = !main && !onPark && !kept && chance(i, j, goesAcross ? 3 : 5) < 0.17;
    if (removed) return;

    const line = goesAcross
      ? bentLine(x(i), y(j), x(i + 1), y(j))
      : bentLine(x(i), y(j), x(i), y(j + 1));
    // Only main roads bridge the canal.
    const crossesCanal = line.some((point) => isNear(point, canal, CANAL_HALF_WIDTH + 3));
    if (crossesCanal && !main) return;

    const kind: StreetKind = main ? 'main' : 'local';
    streets.push({
      from: cornerId(i, j),
      to: goesAcross ? cornerId(i + 1, j) : cornerId(i, j + 1),
      kind,
      lit: main || (!onPark && chance(goesAcross ? 0 : i, goesAcross ? j : 0, 7) > 0.52),
      line,
    });
    sides.set(`${direction}:${i},${j}`, kind);
  };

  for (let i = extent.i[0]; i <= extent.i[1]; i += 1) {
    for (let j = extent.j[0]; j <= extent.j[1]; j += 1) {
      if (i < extent.i[1]) addStreet(i, j, 'across');
      if (j < extent.j[1]) addStreet(i, j, 'down');
    }
  }

  const slants: Array<{ line: Point[]; clearance: number }> = [];
  for (const slant of SLANTS) {
    const passes = Array.from({ length: slant.steps + 1 }, (_, step) => [
      slant.i + step,
      slant.j - step,
    ]).filter(([i, j]) => corners.has(cornerId(i!, j!))) as Array<[number, number]>;
    if (passes.length < 2) continue;

    // The corners themselves zigzag. Drawing the road through the average of each
    // corner and its neighbours straightens it, by less than the road is wide.
    const at = passes.map(([i, j]) => corners.get(cornerId(i, j))!);
    const eased = at.map((point, index): Point => {
      const before = at[index - 1];
      const after = at[index + 1];
      if (!before || !after) return point;
      return [(before[0] + point[0] * 2 + after[0]) / 4, (before[1] + point[1] * 2 + after[1]) / 4];
    });
    const line = curve(eased, SAMPLES);
    slants.push({ line, clearance: HALF_WIDTH[slant.kind] + PAVEMENT });

    for (let index = 1; index < passes.length; index += 1) {
      streets.push({
        from: cornerId(...passes[index - 1]!),
        to: cornerId(...passes[index]!),
        kind: slant.kind,
        lit: slant.lit,
        line: line.slice((index - 1) * SAMPLES, index * SAMPLES + 1),
      });
    }
  }

  // The path across the park, corner to corner, and a loop inside its railings.
  const [parkLeft, parkRight] = PARK.i;
  const [parkTop, parkBottom] = PARK.j;
  const shortcut = curve(
    [
      bend(x(parkLeft), y(parkBottom)),
      bend(x(1) + 6, y(parkBottom - 2)),
      bend(x(3), y(parkTop + 2) - 4),
      bend(x(parkRight), y(parkTop)),
    ],
    8,
  );
  streets.push({
    from: cornerId(parkLeft, parkBottom),
    to: cornerId(parkRight, parkTop),
    kind: 'footpath',
    lit: false,
    line: shortcut,
  });

  const ring = (inset: number, steps = 6): Point[] => {
    const left = x(parkLeft) + inset;
    const right = x(parkRight) - inset;
    const top = y(parkTop) + inset;
    const bottom = y(parkBottom) - inset;
    const edge = (x1: number, y1: number, x2: number, y2: number) =>
      Array.from({ length: steps }, (_, step) =>
        bend(x1 + ((x2 - x1) * step) / steps, y1 + ((y2 - y1) * step) / steps),
      );
    return [
      ...edge(left, top, right, top),
      ...edge(right, top, right, bottom),
      ...edge(right, bottom, left, bottom),
      ...edge(left, bottom, left, top),
    ];
  };
  const park = ring(HALF_WIDTH.local + 1);
  const loop = ring(17);
  const pondCentre = bend(x(1) + 12, y(5) + 14);
  const pond = Array.from({ length: 24 }, (_, step): Point => {
    const angle = (step / 24) * Math.PI * 2;
    const radius = 15 + 3 * Math.sin(angle * 3 + 0.6);
    return [
      pondCentre[0] + Math.cos(angle) * radius * 1.35,
      pondCentre[1] + Math.sin(angle) * radius,
    ];
  });

  const trees: Point[] = [];
  for (let index = 0; index < 120; index += 1) {
    const at = bend(
      x(parkLeft) + 7 + chance(index, 1, 31) * (x(parkRight) - x(parkLeft) - 14),
      y(parkTop) + 7 + chance(index, 2, 37) * (y(parkBottom) - y(parkTop) - 14),
    );
    const clear =
      !isNear(at, shortcut, 5) &&
      !isNear(at, [...loop, loop[0]!], 4) &&
      Math.hypot((at[0] - pondCentre[0]) / 1.35, at[1] - pondCentre[1]) > 22;
    if (clear) trees.push(at);
  }

  const buildings: Building[] = [];
  const squares: Point[][] = [];

  const blocked = (point: Point) =>
    isNear(point, canal, CANAL_HALF_WIDTH + 2.5) ||
    slants.some(({ line, clearance }) => isNear(point, line, clearance));

  const addBuilding = (x1: number, y1: number, x2: number, y2: number, height: number) => {
    const footprint: Building['corners'] = [bend(x1, y1), bend(x2, y1), bend(x2, y2), bend(x1, y2)];
    const middle = bend((x1 + x2) / 2, (y1 + y2) / 2);
    if (blocked(middle) || footprint.some(blocked)) return;
    buildings.push({ corners: footprint, height });
  };

  for (let i = extent.i[0]; i < extent.i[1]; i += 1) {
    for (let j = extent.j[0]; j < extent.j[1]; j += 1) {
      if (insidePark(i, j)) continue;

      const top = sides.get(`across:${i},${j}`);
      const bottom = sides.get(`across:${i},${j + 1}`);
      const left = sides.get(`down:${i},${j}`);
      const right = sides.get(`down:${i + 1},${j}`);
      const inset = (kind: StreetKind | undefined) => (kind ? HALF_WIDTH[kind] + PAVEMENT : 0);
      const x1 = x(i) + inset(left);
      const x2 = x(i + 1) - inset(right);
      const y1 = y(j) + inset(top);
      const y2 = y(j + 1) - inset(bottom);
      const width = x2 - x1;
      const depth = y2 - y1;
      const character = chance(i, j, 13);
      const tall = [top, bottom, left, right].includes('main') ? 6 : 0;

      if (character < 0.045) {
        squares.push([bend(x1, y1), bend(x2, y1), bend(x2, y2), bend(x1, y2)]);
        continue;
      }
      if (character > 0.9 || (tall && character > 0.72)) {
        // One large building: a school, an office, a market hall.
        const trim = 1 + chance(i, j, 17) * 4;
        addBuilding(x1, y1, x2 - trim, y2 - trim, 13 + tall + chance(i, j, 19) * 12);
        continue;
      }

      const row = Math.min(depth * 0.36, 6.4 + chance(i, j, 29) * 2);
      const terrace = (from: number, to: number, y3: number, y4: number, salt: number) => {
        let at = from;
        let house = 0;
        while (to - at > 3.5) {
          const roll = chance(i * 7 + house, j * 5, salt);
          const next = to - at < 11 ? to : Math.min(to, at + 6 + roll * 9);
          const setBack = roll > 0.7 ? 1.1 : 0;
          addBuilding(at, y3 + setBack, next - 0.7, y4 - setBack / 2, 7 + tall + roll * 4);
          at = next;
          house += 1;
        }
      };
      if (top) terrace(x1, x2, y1, y1 + row, 41);
      if (bottom) terrace(x1, x2, y2 - row, y2, 43);
      const middleTop = y1 + (top ? row + 2 : 0);
      const middleBottom = y2 - (bottom ? row + 2 : 0);
      if (middleBottom - middleTop > 5 && width > 16) {
        const wing = 5.4 + chance(i, j, 47) * 1.6;
        if (left) addBuilding(x1, middleTop, x1 + wing, middleBottom, 7 + tall);
        if (right) addBuilding(x2 - wing, middleTop, x2, middleBottom, 7 + tall);
      }
    }
  }

  return {
    corners,
    streets,
    buildings,
    park,
    parkPaths: [[...loop, loop[0]!], shortcut],
    pond,
    squares,
    trees,
    canal,
  };
}
