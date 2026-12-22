/** Small plane-geometry helpers for the town. */

export type Point = readonly [x: number, y: number];

export const distance = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);

export const mix = (a: Point, b: Point, t: number): Point => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];

export function lengthOf(line: readonly Point[]): number {
  let total = 0;
  for (let index = 1; index < line.length; index += 1) {
    total += distance(line[index - 1]!, line[index]!);
  }
  return total;
}

function distanceToSegment(point: Point, a: Point, b: Point): number {
  const span = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2;
  if (span === 0) return distance(point, a);
  const t = ((point[0] - a[0]) * (b[0] - a[0]) + (point[1] - a[1]) * (b[1] - a[1])) / span;
  return distance(point, mix(a, b, Math.min(1, Math.max(0, t))));
}

export function distanceToLine(point: Point, line: readonly Point[]): number {
  let nearest = Infinity;
  for (let index = 1; index < line.length; index += 1) {
    nearest = Math.min(nearest, distanceToSegment(point, line[index - 1]!, line[index]!));
  }
  return nearest;
}

/** Whether a line passes within reach of a point. Most segments are ruled out by their box. */
export function isNear(point: Point, line: readonly Point[], reach: number): boolean {
  const [x, y] = point;
  for (let index = 1; index < line.length; index += 1) {
    const a = line[index - 1]!;
    const b = line[index]!;
    if (x < Math.min(a[0], b[0]) - reach || x > Math.max(a[0], b[0]) + reach) continue;
    if (y < Math.min(a[1], b[1]) - reach || y > Math.max(a[1], b[1]) + reach) continue;
    if (distanceToSegment(point, a, b) < reach) return true;
  }
  return false;
}

/** The point a given distance along a line, held at its ends. */
export function pointAt(line: readonly Point[], along: number): Point {
  let left = Math.max(0, along);
  for (let index = 1; index < line.length; index += 1) {
    const a = line[index - 1]!;
    const b = line[index]!;
    const span = distance(a, b);
    if (left <= span && span > 0) return mix(a, b, left / span);
    left -= span;
  }
  return line[line.length - 1]!;
}

/** How far along a line its nearest point to a given point is. */
export function alongTo(line: readonly Point[], point: Point): number {
  let best = { along: 0, off: Infinity };
  let travelled = 0;
  for (let index = 1; index < line.length; index += 1) {
    const a = line[index - 1]!;
    const b = line[index]!;
    const span = distance(a, b);
    const t =
      span === 0
        ? 0
        : Math.min(
            1,
            Math.max(
              0,
              ((point[0] - a[0]) * (b[0] - a[0]) + (point[1] - a[1]) * (b[1] - a[1])) / span ** 2,
            ),
          );
    const off = distance(point, mix(a, b, t));
    if (off < best.off) best = { along: travelled + span * t, off };
    travelled += span;
  }
  return best.along;
}

/** The part of a line between two distances along it. */
export function slice(line: readonly Point[], from: number, to: number): Point[] {
  const result: Point[] = [pointAt(line, from)];
  let travelled = 0;
  for (let index = 1; index < line.length; index += 1) {
    travelled += distance(line[index - 1]!, line[index]!);
    if (travelled > from + 0.01 && travelled < to - 0.01) result.push(line[index]!);
  }
  result.push(pointAt(line, to));
  return result;
}

/** A smooth curve through a few authored points (Catmull-Rom). */
export function curve(through: readonly Point[], steps = 10): Point[] {
  const result: Point[] = [];
  for (let index = 0; index < through.length - 1; index += 1) {
    const b = through[index]!;
    const c = through[index + 1]!;
    const a = through[index - 1] ?? b;
    const d = through[index + 2] ?? c;
    for (let step = 0; step < steps; step += 1) {
      const t = step / steps;
      const at = (axis: 0 | 1) =>
        0.5 *
        (2 * b[axis] +
          (c[axis] - a[axis]) * t +
          (2 * a[axis] - 5 * b[axis] + 4 * c[axis] - d[axis]) * t ** 2 +
          (3 * b[axis] - a[axis] - 3 * c[axis] + d[axis]) * t ** 3);
      result.push([at(0), at(1)]);
    }
  }
  result.push(through[through.length - 1]!);
  return result;
}

/** Rounds the corners of a line, the way a map app draws a route turning. */
export function fillet(line: readonly Point[], radius: number): Point[] {
  const result: Point[] = [line[0]!];
  for (let index = 1; index < line.length - 1; index += 1) {
    const before = line[index - 1]!;
    const corner = line[index]!;
    const after = line[index + 1]!;
    const cut = Math.min(radius, distance(before, corner) / 2, distance(corner, after) / 2);
    const start = mix(corner, before, cut / (distance(before, corner) || 1));
    const end = mix(corner, after, cut / (distance(corner, after) || 1));
    for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      result.push(mix(mix(start, corner, t), mix(corner, end, t), t));
    }
  }
  result.push(line[line.length - 1]!);
  return result;
}

/** The same line with the points that do not change its shape left out (Ramer–Douglas–Peucker). */
export function simplify(line: readonly Point[], tolerance: number): Point[] {
  const first = line[0]!;
  const last = line[line.length - 1]!;
  let furthest = 0;
  let split = 0;
  for (let index = 1; index < line.length - 1; index += 1) {
    const off = distanceToSegment(line[index]!, first, last);
    if (off > furthest) {
      furthest = off;
      split = index;
    }
  }
  if (furthest <= tolerance) return [first, last];
  return [
    ...simplify(line.slice(0, split + 1), tolerance).slice(0, -1),
    ...simplify(line.slice(split), tolerance),
  ];
}

const round = (value: number) => Math.round(value * 10) / 10;

export function toPath(line: readonly Point[], closed = false): string {
  const body = line.map(([x, y]) => `${round(x)} ${round(y)}`).join('L');
  return `M${body}${closed ? 'Z' : ''}`;
}
