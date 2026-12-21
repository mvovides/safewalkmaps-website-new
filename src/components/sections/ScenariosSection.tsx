import {
  BookOpen,
  Luggage,
  Sunrise,
  TrainFront,
  UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react';
import type { CSSProperties } from 'react';

import { Section, SectionHeading } from '@/components/layout/Section';
import { scenarios, type Scenario } from '@/data/features';

import './night/night.css';

const icons: Record<Scenario['id'], LucideIcon> = {
  'new-city': Luggage,
  dinner: UtensilsCrossed,
  station: TrainFront,
  library: BookOpen,
  shift: Sunrise,
};

/** The sky at each stop, and the first light after the last one. */
const sky = ['500', '700', '800', '950', '900', '400'].map(
  (step) => `rgb(var(--color-navy-${step}))`,
);

/**
 * Real situations rather than fear, on one strip of sky that runs from dusk to
 * first light. Each one leads with its time, because the time is what changes
 * the answer, and its lamp comes on as the reader gets there.
 */
export function ScenariosSection() {
  return (
    <Section id="scenarios" className="pt-0">
      <SectionHeading
        reveal
        title="Ordinary walks, on ordinary evenings."
        lede="Cities are not dangerous places you need protecting from. SafeWalkMaps is for the handful of moments when you stop and wonder which way to go."
      />

      <ol className="night mt-10 min-[1000px]:mt-14">
        {scenarios.map((scenario, index) => {
          const Icon = icons[scenario.id];
          return (
            <li
              key={scenario.id}
              data-reveal="still"
              className="night__stop"
              style={{ '--sky': sky[index], '--sky-next': sky[index + 1] } as CSSProperties}
            >
              <div aria-hidden="true" className="night__sky">
                {index > 0 && <span className="night__walk" />}
                {index < scenarios.length - 1 && <span className="night__walk night__walk--on" />}
                <span
                  data-light
                  className="night__glow"
                  style={{ '--play': '220ms' } as CSSProperties}
                />
                <span className="night__lamp" />
              </div>
              <div className="night__words">
                <p className="flex items-center gap-3">
                  <time className="tabular font-display text-display-md font-extrabold text-navy-800">
                    {scenario.time}
                  </time>
                  <Icon
                    aria-hidden="true"
                    className="h-5 w-5 text-ink-tertiary"
                    strokeWidth={1.75}
                  />
                </p>
                <h3 className="mt-1.5 text-body-xl font-bold">{scenario.title}</h3>
                <p className="mt-1.5 max-w-prose text-ink-secondary min-[1000px]:text-body-sm">
                  {scenario.body}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
