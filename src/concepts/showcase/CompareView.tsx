import type { WalkKey } from '../town/walks';
import type { LookChoice } from './address';
import { concepts, type Concept, type ConceptId } from './catalogue';
import { ConceptPhone } from './ConceptPhone';

export type CompareViewProps = {
  walk: WalkKey;
  onWalkChange: (walk: WalkKey) => void;
  look: LookChoice;
  onOpen: (id: ConceptId) => void;
};

const rows: Array<{ label: string; read: (concept: Concept) => string }> = [
  { label: 'Choosing a route', read: (concept) => concept.choosing },
  { label: 'The score', read: (concept) => concept.score },
  { label: 'Search', read: (concept) => concept.search },
  { label: 'Map on opening', read: (concept) => concept.map },
  { label: 'Best at', read: (concept) => concept.strength },
  { label: 'Costs', read: (concept) => concept.cost },
];

/** All five at once: side by side where there is room, in a row to swipe where there is not. */
export function CompareView({ walk, onWalkChange, look, onOpen }: CompareViewProps) {
  return (
    <>
      <ul className="-mx-gutter flex snap-x snap-mandatory gap-6 overflow-x-auto px-gutter pb-8 pt-2 min-[1200px]:mx-0 min-[1200px]:grid min-[1200px]:snap-none min-[1200px]:grid-cols-5 min-[1200px]:gap-7 min-[1200px]:overflow-visible min-[1200px]:px-0">
        {concepts.map((concept) => (
          <li
            key={concept.id}
            className="flex w-[min(78vw,19.5rem)] shrink-0 snap-center flex-col min-[1200px]:w-auto"
          >
            <ConceptPhone concept={concept} walk={walk} onWalkChange={onWalkChange} look={look} />
            <h2 className="mt-6 flex flex-wrap items-baseline gap-x-2 text-display-sm text-ink-primary">
              <span>
                {concept.number}. {concept.name}
              </span>
              {concept.recommended && (
                <span className="text-body-sm font-semibold text-green-800">Recommended</span>
              )}
            </h2>
            <p className="text-body-sm font-medium text-ink-tertiary">{concept.kind}</p>
            <p className="mb-4 mt-2 text-body-sm text-ink-secondary">{concept.idea}</p>
            <button
              type="button"
              onClick={() => onOpen(concept.id)}
              aria-label={`Look closer at ${concept.name}`}
              className="tappable mt-auto h-11 self-start rounded-pill border border-line-strong bg-white px-5 text-body-sm font-semibold text-navy-800 hover:border-navy-400 active:scale-[0.97]"
            >
              Look closer
            </button>
          </li>
        ))}
      </ul>

      <section aria-labelledby="differences" className="mt-10">
        <h2 id="differences" className="text-display-sm text-ink-primary">
          How they differ
        </h2>
        <div
          className="-mx-gutter mt-4 overflow-x-auto px-gutter"
          tabIndex={0}
          role="region"
          aria-labelledby="differences"
        >
          <table className="w-full min-w-[64rem] table-fixed border-collapse text-left text-body-sm">
            <thead>
              <tr className="border-b border-line-strong">
                <td className="w-32" />
                {concepts.map((concept) => (
                  <th key={concept.id} scope="col" className="py-3 pr-6 text-ink-primary">
                    {concept.number}. {concept.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-b border-line align-top">
                  <th scope="row" className="py-3 pr-4 font-semibold text-ink-primary">
                    {row.label}
                  </th>
                  {concepts.map((concept) => (
                    <td key={concept.id} className="py-3 pr-6 text-ink-secondary">
                      {row.read(concept)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
