import { Device } from '@/components/product/ios/Device';

import type { WalkKey } from '../town/walks';
import type { LookChoice } from './address';
import type { Concept } from './catalogue';

export type ConceptPhoneProps = {
  concept: Concept;
  walk: WalkKey;
  onWalkChange: (walk: WalkKey) => void;
  look: LookChoice;
  className?: string;
};

/** One concept, running in its phone. */
export function ConceptPhone({ concept, walk, onWalkChange, look, className }: ConceptPhoneProps) {
  const shown = look === 'designed' ? concept.look : look;
  const { Screen } = concept;
  return (
    <Device
      label={`Concept ${concept.number}, ${concept.name}: a working example of the app’s main screen`}
      look={shown}
      className={className}
    >
      <Screen walk={walk} onWalkChange={onWalkChange} look={shown} />
    </Device>
  );
}
