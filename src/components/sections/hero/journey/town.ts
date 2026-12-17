import type { JourneyPlan } from './geometry';

/** How far the map runs on below the stage, so it can fade out under the hero. */
export const TOWN_OVERHANG = 240;

/** Path data for one map of the town, ready to be painted by day and by night. */
export type Town = {
  width: number;
  height: number;
  blocks: string;
  windows: string;
  river: string;
  riverWidth: number;
  park: string;
  trees: string;
  streets: string;
  mainStreets: string;
  footpath: string;
};

/** A small seeded generator, so a screen of a given size always shows the same town. */
function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

const n = (value: number) => value.toFixed(1);

/** Half the width of a street, plus the pavement beside it. */
const STREET_HALF = 5;
const MAIN_STREET_HALF = 8;

/**
 * Lays out a plausible town around the streets the two walks use.
 *
 * Everything is in real pixels rather than a scaled drawing, so roads keep their
 * weight on every screen.
 */
export function planTown(plan: JourneyPlan): Town {
  const { width, height, startX, midX, endX, firstY, turnY, endY, park } = plan;
  const random = seeded(11);
  const unit = Math.max(54, Math.min(128, park * 0.86));

  const spread = (from: number, limit: number, direction: 1 | -1) => {
    const out: number[] = [];
    let at = from;
    while (direction > 0 ? at < limit : at > limit) {
      at += direction * unit * (0.72 + random() * 0.62);
      out.push(Math.round(at));
    }
    return out;
  };

  const xs = [startX, midX, endX, ...spread(startX, -40, -1), ...spread(endX, width + 40, 1)];
  if (endX - midX > unit * 1.5) xs.push(Math.round((midX + endX) / 2 + unit * 0.12));
  const ys = [
    firstY,
    turnY,
    endY,
    ...spread(firstY, -40, -1),
    ...spread(endY, height + TOWN_OVERHANG + 20, 1),
  ];
  xs.sort((a, b) => a - b);
  ys.sort((a, b) => a - b);

  const main = new Set([firstY, turnY, midX, endX]);
  const half = (street: number) => (main.has(street) ? MAIN_STREET_HALF : STREET_HALF);

  let blocks = '';
  let windows = '';
  xs.forEach((x0, i) => {
    const x1 = xs[i + 1];
    if (x1 === undefined) return;
    ys.forEach((y0, j) => {
      const y1 = ys[j + 1];
      if (y1 === undefined) return;
      if (x0 === startX && y0 === turnY) return; // the park
      const x = x0 + half(x0);
      const y = y0 + half(y0);
      const w = x1 - half(x1) - x;
      const h = y1 - half(y1) - y;
      if (w < 8 || h < 8) return;
      const columns = w > 78 ? 2 + (random() > 0.6 ? 1 : 0) : 1;
      const rows = h > 78 ? 2 : 1;
      for (let c = 0; c < columns; c += 1) {
        for (let r = 0; r < rows; r += 1) {
          if (columns * rows > 2 && random() < 0.13) continue; // a yard
          const bw = w / columns - 3;
          const bh = h / rows - 3;
          const bx = x + (w / columns) * c;
          const by = y + (h / rows) * r;
          blocks += `M${n(bx)} ${n(by)}h${n(bw)}v${n(bh)}h${n(-bw)}z`;
          if (random() > 0.72) windows += `M${n(bx + bw * 0.3)} ${n(by + bh * 0.4)}h5v5h-5z`;
        }
      }
    });
  });

  // The park, with trees kept off the footpath that crosses it.
  const px = startX + 6;
  const py = turnY + MAIN_STREET_HALF;
  const pw = Math.max(0, park - 14);
  const ph = Math.max(0, park - 16);
  let trees = '';
  for (let i = 0; i < 9; i += 1) {
    const tx = px + 10 + random() * Math.max(0, pw - 20);
    const ty = py + 10 + random() * Math.max(0, ph - 20);
    const r = 3.5 + random() * 3;
    if (Math.abs(tx - startX - (ty - turnY)) < 15) continue;
    trees += `M${n(tx - r)} ${n(ty)}a${n(r)} ${n(r)} 0 1 0 ${n(r * 2)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-r * 2)} 0z`;
  }

  const bottom = height + TOWN_OVERHANG + 10;
  let streets = '';
  let mainStreets = '';
  for (const x of xs) {
    const line = `M${x} -10V${bottom}`;
    if (main.has(x)) mainStreets += line;
    // Streets stop at the park rather than running through it.
    else if (x > startX && x < midX) streets += `M${x} -10V${turnY}M${x} ${endY}V${bottom}`;
    else streets += line;
  }
  for (const y of ys) {
    const line = `M-10 ${y}H${width + 10}`;
    if (main.has(y)) mainStreets += line;
    else streets += line;
  }

  return {
    width,
    height: height + TOWN_OVERHANG,
    blocks,
    windows,
    river: `M -40 ${n(height * 0.94)} C ${n(width * 0.1)} ${n(height * 0.82)}, ${n(width * 0.12)} ${n(height * 0.6)}, ${n(width * 0.05)} ${n(height * 0.36)} S ${n(width * 0.12)} ${n(height * 0.04)}, ${n(width * 0.06)} -60`,
    riverWidth: Math.max(34, width * 0.042),
    park: `M${px} ${py}h${pw}v${ph}h${-pw}z`,
    trees,
    streets,
    mainStreets,
    footpath: `M${startX} ${turnY}L${midX} ${endY}`,
  };
}
