import { useRef, useState } from 'react';

import { KeyMap, KeySymbol } from '@/components/illustrations/KeyMap';
import { Section, SectionHeading } from '@/components/layout/Section';
import { signals, type SignalId } from '@/data/signals';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useReadingLine } from '@/hooks/useReadingLine';
import { cn } from '@/lib/cn';

/** How the whole score divides between the five signals, one block each. */
function WeightBar({ active }: { active: SignalId | null }) {
  const signal = signals.find(({ id }) => id === active);

  return (
    <div aria-hidden="true" className="mt-3 min-[1000px]:mt-5">
      <div className="flex gap-[3px]">
        {signals.map(({ id, weight }) => (
          <span
            key={id}
            style={{ flexGrow: weight }}
            className={cn(
              'h-2 basis-0 rounded-full transition-colors duration-base',
              id === active ? 'bg-green-500' : 'bg-navy-200',
            )}
          />
        ))}
      </div>
      <p className="mt-2 flex justify-between text-body-sm text-ink-secondary">
        <span>{signal?.title ?? 'The whole score'}</span>
        <span className="tabular font-semibold text-ink-primary">{signal?.weight ?? 100}%</span>
      </p>
    </div>
  );
}

/**
 * The five signals behind a score, read against the map they are read from.
 *
 * The map stays in view while the list scrolls past, and picks out whichever
 * signal the reader has reached. A mouse can also point at one directly. Both
 * are a second way to see what the words already say.
 */
export function SignalsSection() {
  const listRef = useRef<HTMLDListElement>(null);
  const sideBySide = useMediaQuery('(min-width: 1000px)');
  // Below the map on a phone; level with the middle of it beside the list.
  const reached = useReadingLine<SignalId>(listRef, sideBySide ? 0.45 : 0.62);
  const [pointed, setPointed] = useState<SignalId | null>(null);
  const active = pointed ?? reached;

  return (
    <Section id="signals" className="scroll-mt-0">
      <SectionHeading
        reveal
        title="Five things go into it."
        lede="Each one is read street by street, for the time you are leaving. None of them is perfect, so here is what each one cannot tell you."
      />

      <div className="mt-8 grid min-[1000px]:mt-14 min-[1000px]:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] min-[1000px]:gap-14">
        {/* On a phone the list passes under this block, so it has a ground of its own. */}
        <div className="sticky top-0 z-[2] -mx-1 self-start bg-surface px-1 pb-3 pt-3 min-[1000px]:top-24 min-[1000px]:mx-0 min-[1000px]:p-0">
          <div
            data-nav-theme="dark"
            className="relative h-[min(15rem,34svh)] overflow-hidden rounded-2xl bg-surface-navy min-[700px]:h-[min(22rem,40svh)] min-[1000px]:h-[min(31rem,calc(100svh-14rem))] min-[1000px]:rounded-3xl"
          >
            <KeyMap active={active} className="absolute inset-0" />
          </div>
          <WeightBar active={active} />
          {/* The list fades out before it goes under. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-full h-6 bg-gradient-to-b from-surface to-surface/0 min-[1000px]:hidden"
          />
        </div>

        <dl ref={listRef}>
          {signals.map((signal) => {
            const isActive = signal.id === active;
            return (
              <div
                key={signal.id}
                data-reading={signal.id}
                className="grid grid-cols-[3rem_minmax(0,1fr)_auto] gap-x-4 border-b border-line py-7 last:border-b-0 min-[1000px]:py-8 min-[1000px]:first:pt-2"
                onPointerEnter={(event) => event.pointerType === 'mouse' && setPointed(signal.id)}
                onPointerLeave={() => setPointed(null)}
              >
                <KeySymbol
                  signal={signal.id}
                  className={cn(
                    'row-span-3 self-start ring-2 ring-offset-2 transition-shadow duration-base',
                    isActive ? 'ring-green-500' : 'ring-transparent',
                  )}
                />
                <dt className="self-center text-body-xl font-bold text-ink-primary">
                  {signal.title}
                </dt>
                <dd
                  className={cn(
                    'tabular self-center font-display text-body-xl font-extrabold transition-colors duration-base',
                    isActive ? 'text-green-800' : 'text-ink-primary',
                  )}
                >
                  {signal.weight}%<span className="sr-only"> of the score</span>
                </dd>
                <dd className="col-span-2 col-start-2 mt-1.5 text-ink-secondary">{signal.body}</dd>
                <dd className="col-span-2 col-start-2 mt-3 border-l-2 border-line-strong pl-3.5 text-body-sm text-ink-tertiary">
                  {signal.caveat}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
    </Section>
  );
}
