import { Section, SectionHeading } from '@/components/layout/Section';
import { scenarios } from '@/data/features';

/**
 * Real situations rather than fear. Each one leads with its time, because the
 * time is what changes the answer, and they run in the order a night does.
 */
export function ScenariosSection() {
  return (
    <Section id="scenarios" className="pt-0">
      <SectionHeading
        title="Ordinary walks, on ordinary evenings."
        lede="Cities are not dangerous places you need protecting from. SafeWalkMaps is for the handful of moments when you stop and wonder which way to go."
      />

      <ol className="mt-8 min-[1000px]:mt-12">
        {scenarios.map((scenario) => (
          <li
            key={scenario.id}
            className="grid gap-x-10 gap-y-1 border-b border-line py-7 last:border-b-0 min-[700px]:grid-cols-[9rem_minmax(0,1fr)] min-[1000px]:grid-cols-[13rem_minmax(0,1fr)_minmax(0,1.4fr)] min-[1000px]:items-baseline"
          >
            <p className="tabular font-display text-display-md font-extrabold text-navy-800 min-[700px]:row-span-2 min-[1000px]:row-span-1">
              <time>{scenario.time}</time>
            </p>
            <h3 className="text-body-xl font-bold">{scenario.title}</h3>
            <p className="max-w-prose text-ink-secondary">{scenario.body}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
