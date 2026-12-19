import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

import { KeyMap, KeySymbol } from '@/components/illustrations/KeyMap';
import { Section, SectionHeading } from '@/components/layout/Section';
import { signals, type SignalId } from '@/data/signals';
import { cn } from '@/lib/cn';

export type MapKeySectionProps = {
  id: string;
  title: string;
  lede: string;
  /** Also say what each signal cannot tell you. */
  withLimits?: boolean;
};

/**
 * The score, explained the way a map explains itself: a piece of city with
 * everything marked on it, and the key that says what the marks mean.
 *
 * Pointing at a line of the key picks it out on the map. That is a shortcut for
 * a mouse and adds nothing that the words do not already say.
 */
export function MapKeySection({ id, title, lede, withLimits = false }: MapKeySectionProps) {
  const [active, setActive] = useState<SignalId | null>(null);

  return (
    // The section's own top padding clears the navigation.
    <Section id={id} className="scroll-mt-0">
      <SectionHeading title={title} lede={lede} />

      <div className="mt-10 grid gap-6 min-[1000px]:mt-14 min-[1000px]:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] min-[1000px]:gap-14">
        <div
          data-reveal="scale"
          className={cn(
            'relative h-[19rem] overflow-hidden rounded-3xl bg-surface-navy sm:h-[26rem]',
            'min-[1000px]:h-full',
            // The longer key would stretch the map out of shape; let it travel instead.
            withLimits && 'min-[1000px]:sticky min-[1000px]:top-24 min-[1000px]:h-[34rem]',
          )}
        >
          <KeyMap active={active} className="absolute inset-0" />
        </div>

        <dl>
          {signals.map((signal) => (
            <div
              key={signal.id}
              className="grid grid-cols-[3rem_minmax(0,1fr)_auto] gap-x-4 gap-y-1 border-b border-line py-5 first:pt-0 last:border-b-0 min-[1000px]:first:pt-5"
              onPointerEnter={(event) => event.pointerType === 'mouse' && setActive(signal.id)}
              onPointerLeave={() => setActive(null)}
            >
              <KeySymbol signal={signal.id} className="row-span-2 self-start" />
              <dt className="text-body-lg font-semibold text-ink-primary">{signal.title}</dt>
              <dd className="tabular text-body-lg font-semibold text-ink-primary">
                {signal.weight}%<span className="sr-only"> of the score</span>
              </dd>
              <dd className="col-span-2 col-start-2 text-ink-secondary">
                {signal.body}
                {withLimits && (
                  <span className="mt-1.5 block text-body-sm text-ink-tertiary">
                    {signal.caveat}
                  </span>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {!withLimits && (
        <Link
          to="/safety-score"
          className="group mt-8 inline-flex min-h-11 items-center gap-1.5 rounded-md font-semibold text-navy-800 hover:text-navy-600"
        >
          See how a score is worked out
          <ArrowRight
            aria-hidden="true"
            className="h-4 w-4 transition-transform duration-base ease-out-expo group-hover:translate-x-0.5"
          />
        </Link>
      )}
    </Section>
  );
}
