import { useEffect, useState } from 'react';

import { Logo } from '@/components/brand/Logo';
import { ILLUSTRATIVE_NOTE } from '@/data/city';

import { readAddress, writeAddress, type LookChoice, type Showing } from './showcase/address';
import { conceptById, concepts, type ConceptId } from './showcase/catalogue';
import { Choice } from './showcase/Choice';
import { CompareView } from './showcase/CompareView';
import { HeroPreview } from './showcase/HeroPreview';
import { OneView } from './showcase/OneView';
import { PageView } from './showcase/PageView';
import { walkKeys, walkNames, type WalkKey } from './town/walks';

const views = [
  { value: 'compare', label: 'Compare' },
  { value: 'one', label: 'One at a time' },
  { value: 'page', label: 'On the page' },
] as const;

const looks: ReadonlyArray<{ value: LookChoice; label: string }> = [
  { value: 'designed', label: 'As designed' },
  { value: 'day', label: 'Light' },
  { value: 'night', label: 'Dark' },
];

const routes = walkKeys.map((key) => ({ value: key, label: walkNames[key] }));
const numbers = concepts.map(({ id, number, name }) => ({
  value: id,
  label: `${number}. ${name}`,
}));

/**
 * Five directions for the app's main screen, to compare and choose from.
 *
 * A review page, not part of the site: `npm run build` leaves it out. What is showing is
 * kept in the address, so a link goes back to the same thing.
 */
export function ConceptsPage() {
  const [showing, setShowing] = useState<Showing>(() => readAddress(window.location.search));
  const { view, look, walk } = showing;
  const concept = conceptById(showing.concept);
  const change = (next: Partial<Showing>) => setShowing((now) => ({ ...now, ...next }));
  const chooseWalk = (next: WalkKey) => change({ walk: next });

  const embedded = new URLSearchParams(window.location.search).has('embed');
  useEffect(() => {
    if (!embedded) window.history.replaceState(null, '', writeAddress(showing));
  }, [embedded, showing]);

  if (embedded) return <HeroPreview concept={concept} walk={walk} look={look} />;

  const open = (id: ConceptId) => {
    change({ view: 'one', concept: id });
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="min-h-screen bg-surface-secondary pb-24">
      <header className="z-50 border-b border-line bg-surface-secondary/92 backdrop-blur-md min-[900px]:sticky min-[900px]:top-0">
        <div className="mx-auto flex max-w-[106rem] flex-wrap items-center gap-x-5 gap-y-2 px-gutter py-3">
          <Logo className="mr-auto" />
          <Choice
            label="View"
            options={views}
            value={view}
            onChange={(next) => change({ view: next })}
          />
          <div className="-mx-gutter flex max-w-[100vw] gap-3 overflow-x-auto px-gutter min-[900px]:mx-0 min-[900px]:px-0">
            <Choice
              label="Route"
              className="max-w-none"
              options={routes}
              value={walk}
              onChange={chooseWalk}
            />
            <Choice
              label="Appearance"
              className="max-w-none"
              options={looks}
              value={look}
              onChange={(next) => change({ look: next })}
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[106rem] px-gutter pt-8 min-[900px]:pt-10">
        <h1
          className={
            view === 'compare' ? 'max-w-[20ch] text-display-md text-ink-primary' : 'sr-only'
          }
        >
          Five directions for the app’s main screen
        </h1>
        {view === 'compare' && (
          <p className="mb-8 mt-3 max-w-prose text-body text-ink-secondary">
            Every phone here works. Choose a route on one and the rest follow, or switch them all to
            light or dark to compare the design and not the colours.
          </p>
        )}

        {view !== 'compare' && (
          <div className="-mx-gutter mb-10 overflow-x-auto px-gutter">
            <Choice
              label="Concept"
              options={numbers}
              value={concept.id}
              onChange={(id) => change({ concept: id })}
              className="max-w-none"
            />
          </div>
        )}

        {view === 'compare' && (
          <CompareView walk={walk} onWalkChange={chooseWalk} look={look} onOpen={open} />
        )}
        {view === 'one' && (
          <OneView concept={concept} walk={walk} onWalkChange={chooseWalk} look={look} />
        )}
        {view === 'page' && <PageView showing={showing} concept={concept} />}

        <p className="mt-14 max-w-prose text-body-sm text-ink-tertiary">
          {ILLUSTRATIVE_NOTE} The town is made up, and the screens show the app as it might be, not
          as it is today.
        </p>
      </main>
    </div>
  );
}
