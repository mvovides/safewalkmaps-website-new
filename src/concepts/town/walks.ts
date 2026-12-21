import type { RouteKey } from '@/data/city';
import { walkKeys, walks as described, type Walk as DescribedWalk } from '@/data/walks';
import { laidWalks, type LaidStretch, type LaidWalk } from '@/town/walkLines';

/** What the app says about each walk, together with where it runs on the flat map. */

export type WalkKey = RouteKey;

export type Stretch = LaidStretch & { score: number };

export type Walk = DescribedWalk & Omit<LaidWalk, 'stretches'> & { stretches: Stretch[] };

const join = (key: WalkKey): Walk => ({
  ...described[key],
  ...laidWalks[key],
  stretches: laidWalks[key].stretches.map((stretch, index) => ({
    ...stretch,
    score: described[key].scores[index]!,
  })),
});

export const walks: Record<WalkKey, Walk> = {
  fastest: join('fastest'),
  balanced: join('balanced'),
  safer: join('safer'),
};

export { lowestStretch } from '@/data/walks';
export { home, start, town } from '@/town/walkLines';
export { walkKeys };
