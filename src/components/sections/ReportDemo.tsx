import { Check, Construction, LightbulbOff, TriangleAlert, type LucideIcon } from 'lucide-react';
import { useEffect, useState, type CSSProperties } from 'react';

import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';

type Report = { id: string; label: string; age: string; weight: number };

const kinds: { label: string; short: string; icon: LucideIcon }[] = [
  { label: 'Street light out', short: 'Light out', icon: LightbulbOff },
  { label: 'Pavement closed', short: 'Closed', icon: Construction },
  { label: 'Underpass feels wrong', short: 'Feels wrong', icon: TriangleAlert },
];

/** Three reports losing weight as they age. The bar shrinks; the words stay readable. */
const examples: Report[] = [
  { id: 'light', label: 'Street light out', age: '2 days', weight: 0.94 },
  { id: 'pavement', label: 'Pavement closed', age: '9 days', weight: 0.6 },
  { id: 'underpass', label: 'Underpass dark', age: '24 days', weight: 0.25 },
];

/** How long the button says "Reported" before it is ready for another. */
const THANKS_MS = 1800;

/**
 * Reporting something, to try out: pick what is wrong, send it, and it joins
 * the list at full strength above the older ones. Nothing leaves the page, and
 * the card says so.
 */
export function ReportDemo() {
  const [picked, setPicked] = useState<number | null>(null);
  const [mine, setMine] = useState<Report | null>(null);
  const [thanks, setThanks] = useState(false);

  useEffect(() => {
    if (!thanks) return undefined;
    const timer = setTimeout(() => setThanks(false), THANKS_MS);
    return () => clearTimeout(timer);
  }, [thanks]);

  const send = () => {
    const kind = picked === null ? undefined : kinds[picked];
    if (!kind) return;
    // One at a time: a list that kept growing would push the page around.
    setMine({ id: `mine-${Date.now()}`, label: kind.label, age: 'Now', weight: 1 });
    setPicked(null);
    setThanks(true);
  };

  const reports = mine ? [mine, ...examples.slice(0, 2)] : examples;

  return (
    <div className="mt-6">
      <p className="text-body-sm font-semibold text-ink-primary">
        Try it.{' '}
        <span className="font-normal text-ink-tertiary">An example, so nothing is sent.</span>
      </p>

      <div role="group" aria-label="What is wrong?" className="mt-3 grid grid-cols-3 gap-2">
        {kinds.map(({ short, icon: Icon }, index) => (
          <button
            key={short}
            type="button"
            aria-pressed={picked === index}
            onClick={() => setPicked(picked === index ? null : index)}
            className={cn(
              'tappable flex min-h-[4.75rem] touch-manipulation flex-col items-center justify-center gap-1.5 rounded-xl border bg-surface px-1 text-caption font-semibold',
              'active:scale-[0.96] motion-reduce:active:scale-100',
              picked === index
                ? 'border-green-600 bg-green-50 text-green-900'
                : 'border-line text-ink-primary',
            )}
          >
            <Icon aria-hidden="true" className="h-5 w-5" strokeWidth={1.75} />
            {short}
          </button>
        ))}
      </div>

      <Button
        size="md"
        onClick={send}
        aria-disabled={picked === null}
        className={cn('mt-2 w-full', picked === null && !thanks && 'opacity-55')}
      >
        {thanks && picked === null ? (
          <>
            <Check aria-hidden="true" className="h-4 w-4" strokeWidth={2.5} />
            Reported
          </>
        ) : (
          'Report it'
        )}
      </Button>
      <p role="status" className="sr-only">
        {thanks && mine && `${mine.label}: added to the example list. Nothing was sent.`}
      </p>

      <ul className="mt-6 grid gap-3.5" aria-label="Example reports, newest first">
        {reports.map(({ id, label, age, weight }, index) => (
          <li
            key={id}
            className={cn(
              'grid grid-cols-[1fr_auto] gap-x-4 gap-y-1.5 text-body-sm',
              mine?.id === id && 'animate-fade-rise',
            )}
          >
            <span className="font-medium text-ink-primary">{label}</span>
            <span className="text-ink-tertiary">{age}</span>
            <span
              aria-hidden="true"
              className="col-span-2 h-1.5 overflow-hidden rounded-full bg-navy-800/10"
            >
              <span
                data-grow="across"
                className="block h-full rounded-full bg-green-500"
                style={
                  { width: `${weight * 100}%`, '--play': `${200 + index * 90}ms` } as CSSProperties
                }
              />
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-caption text-ink-tertiary">
        The bar is how much each report still counts.
      </p>
    </div>
  );
}
