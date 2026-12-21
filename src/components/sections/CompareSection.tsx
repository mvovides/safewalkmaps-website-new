import { Section, SectionHeading } from '@/components/layout/Section';
import { getRoute, ILLUSTRATIVE_NOTE, type RouteOption } from '@/data/city';

const fastest = getRoute('fastest');
const safer = getRoute('safer');

const rows: { label: string; value: (route: RouteOption) => string }[] = [
  { label: 'Time', value: (route) => `${route.minutes} min` },
  { label: 'Distance', value: (route) => `${route.distanceKm.toFixed(1)} km` },
  { label: 'On low-scoring streets', value: (route) => `${route.exposurePercent}%` },
  { label: 'Safety score', value: (route) => `${route.safetyScore}` },
];

/** The two walks from the opening, side by side in numbers. */
export function CompareSection() {
  return (
    <Section id="routes" className="pt-0">
      <div className="grid items-start gap-10 min-[1000px]:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] min-[1000px]:gap-24">
        <SectionHeading
          title="Three minutes is usually the whole difference."
          lede="Neither route is wrong. You were only ever shown one of them, and never told what the other would buy you."
        />

        <div>
          <table className="tabular w-full border-collapse text-left">
            <caption className="sr-only">The same walk by the fastest and the safest route</caption>
            <thead>
              <tr className="border-b border-line-strong text-body-sm font-semibold sm:text-body">
                <th scope="col" className="py-4 pr-3 font-semibold text-ink-secondary">
                  The same walk
                </th>
                <th scope="col" className="w-[28%] whitespace-nowrap py-4 pr-2 font-semibold">
                  <span
                    aria-hidden="true"
                    className="mr-1.5 inline-block h-2 w-2 rounded-full bg-navy-400 sm:mr-2 sm:h-2.5 sm:w-2.5"
                  />
                  Fastest
                </th>
                <th scope="col" className="w-[28%] whitespace-nowrap py-4 pr-2 font-semibold">
                  <span
                    aria-hidden="true"
                    className="mr-1.5 inline-block h-2 w-2 rounded-full bg-green-500 sm:mr-2 sm:h-2.5 sm:w-2.5"
                  />
                  Safest
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-b border-line last:border-b-0">
                  <th scope="row" className="py-4 pr-3 font-normal text-ink-secondary">
                    {row.label}
                  </th>
                  <td className="py-4 text-body-lg font-semibold text-ink-secondary">
                    {row.value(fastest)}
                  </td>
                  <td className="py-4 text-body-lg font-semibold">{row.value(safer)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="demo-note mt-3">{ILLUSTRATIVE_NOTE}</p>
        </div>
      </div>
    </Section>
  );
}
