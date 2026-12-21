import { walkKeys, type WalkKey } from '../town/walks';
import { conceptById, type ConceptId } from './catalogue';

export type View = 'compare' | 'one' | 'page';
export type LookChoice = 'designed' | 'day' | 'night';

export type Showing = { view: View; concept: ConceptId; walk: WalkKey; look: LookChoice };

const oneOf = <T extends string>(value: string | null, allowed: readonly T[], otherwise: T): T =>
  allowed.find((option) => option === value) ?? otherwise;

/** What an address asks for. Anything it does not say, or says wrongly, falls back. */
export function readAddress(search: string): Showing {
  const params = new URLSearchParams(search);
  return {
    view: oneOf(params.get('view'), ['compare', 'one', 'page'], 'compare'),
    concept: conceptById(params.get('concept')).id,
    walk: oneOf(params.get('route'), walkKeys, 'safer'),
    look: oneOf(params.get('look'), ['designed', 'day', 'night'], 'designed'),
  };
}

export function writeAddress({ view, concept, walk, look }: Showing): string {
  return `?${new URLSearchParams({ view, concept, route: walk, look }).toString()}`;
}
