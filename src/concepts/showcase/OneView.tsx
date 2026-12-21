import type { WalkKey } from '../town/walks';
import type { LookChoice } from './address';
import type { Concept } from './catalogue';
import { ConceptPhone } from './ConceptPhone';

export type OneViewProps = {
  concept: Concept;
  walk: WalkKey;
  onWalkChange: (walk: WalkKey) => void;
  look: LookChoice;
};

/** One concept at the size of a real phone, with what to try and what it trades away. */
export function OneView({ concept, walk, onWalkChange, look }: OneViewProps) {
  const notes = [
    { title: 'Best at', body: concept.strength },
    { title: 'Costs', body: concept.cost },
    { title: 'From Apple and Google', body: concept.borrowed },
    { title: 'SafeWalkMaps’ own', body: concept.own },
  ];

  return (
    <div className="grid items-start gap-12 min-[900px]:grid-cols-[minmax(0,26.3rem)_minmax(0,1fr)] min-[900px]:gap-16">
      <ConceptPhone
        // A new concept starts from its own opening state.
        key={concept.id}
        concept={concept}
        walk={walk}
        onWalkChange={onWalkChange}
        look={look}
        className="mx-auto max-w-[26.3rem]"
      />

      <div className="max-w-prose min-[900px]:pt-8">
        <p className="text-body-sm font-semibold text-ink-tertiary">
          {concept.kind}
          {concept.recommended && <span className="text-green-800"> · Recommended</span>}
        </p>
        <h2 className="mt-1 text-display-lg text-ink-primary">
          {concept.number}. {concept.name}
        </h2>
        <p className="mt-4 text-body-lg text-ink-secondary">{concept.idea}</p>

        <h3 className="mt-9 text-body font-bold text-ink-primary">Try it</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-body text-ink-secondary marker:text-green-500">
          {concept.tryIt.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <dl className="mt-9 grid gap-x-10 gap-y-6 sm:grid-cols-2">
          {notes.map((note) => (
            <div key={note.title}>
              <dt className="text-body font-bold text-ink-primary">{note.title}</dt>
              <dd className="mt-1 text-body-sm text-ink-secondary">{note.body}</dd>
            </div>
          ))}
        </dl>

        <h3 className="mt-9 text-body font-bold text-ink-primary">In SwiftUI</h3>
        <ul className="mt-2 space-y-1.5 font-mono text-caption text-ink-secondary">
          {concept.swiftUI.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
