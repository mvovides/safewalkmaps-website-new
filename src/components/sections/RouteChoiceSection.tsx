import { useState } from 'react';

import { AnimatedCounter } from '@/components/animations/AnimatedCounter';
import { Section, SectionHeading } from '@/components/layout/Section';
import { PhoneFrame } from '@/components/product/PhoneFrame';
import { RoutePickerScreen } from '@/components/product/RoutePickerScreen';
import { Chip } from '@/components/ui/Chip';
import { SegmentedTabs } from '@/components/ui/SegmentedTabs';
import {
  defaultRouteKey,
  getRoute,
  ILLUSTRATIVE_NOTE,
  routes,
  type RouteKey,
  type RouteOption,
} from '@/data/city';

const options = routes.map((route) => ({
  value: route.key,
  label: route.name,
  meta: `${route.minutes} min`,
}));

const details = ({ lowestSegment, exposurePercent, confidencePercent }: RouteOption) =>
  [
    ['Lowest stretch', `${lowestSegment}`],
    ['Low-scoring', `${exposurePercent}%`],
    ['Confidence', `${confidencePercent}%`],
  ] as const;

/**
 * The choice itself, made by the reader.
 *
 * On a phone the control and the figures it changes come first, with the app
 * right under them, so choosing a route changes what is in front of you, and
 * the finer detail follows. With room to spare the app stands beside it all.
 */
export function RouteChoiceSection() {
  const [selected, setSelected] = useState<RouteKey>(defaultRouteKey);
  const route = getRoute(selected);
  const fastest = getRoute('fastest');
  const delta = route.minutes - fastest.minutes;

  return (
    <Section id="compare" className="pt-0">
      <SectionHeading
        reveal
        title="You pick the route."
        lede="Fastest, Balanced and Safest sit side by side with their times, distances and scores. Try them: the phone and the numbers follow your choice."
      />

      <div className="mt-8 grid gap-x-16 min-[900px]:mt-14 min-[900px]:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] min-[900px]:grid-rows-[1fr_auto_auto_1fr]">
        <div className="min-[900px]:self-end" data-reveal>
          <SegmentedTabs
            options={options}
            value={selected}
            onChange={setSelected}
            idPrefix="route"
            label="Compare walking routes"
          />
        </div>

        <div
          role="tabpanel"
          id={`route-panel-${selected}`}
          aria-labelledby={`route-tab-${selected}`}
          className="contents"
        >
          <dl className="mt-7 grid grid-cols-3 gap-4 min-[900px]:mt-9">
            <div>
              <dt className="text-body-sm font-medium text-ink-secondary">Time</dt>
              <dd className="mt-1 flex items-baseline gap-1.5">
                <AnimatedCounter
                  value={route.minutes}
                  live
                  durationMs={620}
                  className="font-display text-display-md font-extrabold text-ink-primary"
                />
                <span className="text-body font-medium text-ink-tertiary">min</span>
              </dd>
            </div>
            <div>
              <dt className="text-body-sm font-medium text-ink-secondary">Distance</dt>
              <dd className="tabular mt-1 flex items-baseline gap-1.5 font-display text-display-md font-extrabold text-ink-primary">
                {route.distanceKm.toFixed(1)}
                <span className="font-sans text-body font-medium tracking-normal text-ink-tertiary">
                  km
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-body-sm font-medium text-ink-secondary">Score</dt>
              <dd className="mt-1 flex items-baseline gap-1">
                <AnimatedCounter
                  value={route.safetyScore}
                  live
                  durationMs={620}
                  className="font-display text-display-md font-extrabold text-green-800"
                />
                <span className="text-body font-medium text-ink-tertiary">/100</span>
              </dd>
            </div>
          </dl>

          <div className="mt-6 min-[900px]:mt-8">
            <p className="text-body-lg text-ink-secondary">
              {route.summary}
              {delta > 0 && (
                <>
                  {' '}
                  <span className="font-medium text-ink-primary">
                    {delta} minute{delta === 1 ? '' : 's'} more than the fastest option.
                  </span>
                </>
              )}
            </p>
          </div>

          <div className="order-2 mt-9 min-[900px]:order-none min-[900px]:mt-5">
            <ul className="flex flex-wrap gap-2.5">
              {route.factors.map((factor) => (
                <li key={factor.label}>
                  <Chip tone={factor.tone}>{factor.label}</Chip>
                </li>
              ))}
            </ul>

            <dl className="mt-6 grid grid-cols-3 gap-4 border-t border-line pt-5">
              {details(route).map(([label, value]) => (
                <div key={label}>
                  <dt className="text-caption text-ink-tertiary">{label}</dt>
                  <dd className="tabular mt-0.5 text-body-lg font-semibold text-ink-primary">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>

            <p className="demo-note mt-5">{ILLUSTRATIVE_NOTE}</p>
          </div>
        </div>

        {/* The live phone. */}
        <div
          className="order-1 mx-auto mt-9 w-full max-w-[17.5rem] min-[900px]:order-none min-[900px]:col-start-2 min-[900px]:row-span-4 min-[900px]:row-start-1 min-[900px]:mt-0 min-[900px]:max-w-[20.5rem]"
          data-reveal="scale"
        >
          <PhoneFrame
            interactive
            elevation="soft"
            label={`SafeWalkMaps showing the ${route.name.toLowerCase()} route: ${route.minutes} minutes, safety score ${route.safetyScore}.`}
          >
            <RoutePickerScreen activeRoute={selected} onSelect={setSelected} />
          </PhoneFrame>
        </div>
      </div>
    </Section>
  );
}
