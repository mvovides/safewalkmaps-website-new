/** How far ahead, in milliseconds, a flick is carried before the nearest stop is chosen. */
const CARRY = 160;

/** The stop a sheet let go at a height, moving at a speed, should settle on. */
export function settle(detents: number[], height: number, velocity: number): number {
  const aim = height + velocity * CARRY;
  let nearest = 0;
  detents.forEach((stop, index) => {
    if (Math.abs(stop - aim) < Math.abs((detents[nearest] ?? 0) - aim)) nearest = index;
  });
  return nearest;
}
