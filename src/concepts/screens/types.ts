import type { Look } from '@/components/product/ios/inks';

import type { WalkKey } from '../town/walks';

/** What every concept is given. The showcase holds the choice, so all of them can share it. */
export type ScreenProps = {
  walk: WalkKey;
  onWalkChange: (walk: WalkKey) => void;
  look: Look;
};
