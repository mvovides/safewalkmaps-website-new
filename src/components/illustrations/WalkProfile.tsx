import { useState, type CSSProperties, type PointerEvent } from 'react';

import { getRoute } from '@/data/city';
import { LOW_SCORING, walkProfiles } from '@/data/walkProfiles';
import { cn } from '@/lib/cn';

export type WalkProfileProps = {
  route: keyof typeof walkProfiles;
  className?: string;
};

/**
 * One walk as a row of lamps: a bar for each stretch, as tall as that stretch
 * scores. A low-scoring stretch is drawn as an outline, unlit, so it reads
 * without relying on its colour.
 *
 * Moving a pointer or a finger along the row reads out each stretch. That adds
 * detail for the curious; the figures that matter are in the text beside it.
 */
export function WalkProfile({ route: key, className }: WalkProfileProps) {
  const route = getRoute(key);
  const scores = walkProfiles[key];
  const lowest = scores.indexOf(route.lowestSegment);
  const [at, setAt] = useState<number | null>(null);
  const marked = at ?? lowest;

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const index = Math.floor(((event.clientX - box.left) / box.width) * scores.length);
    setAt(Math.min(scores.length - 1, Math.max(0, index)));
  };

  const fill = key === 'safer' ? 'bg-green-400' : 'bg-[#7FA6E0]';
  const outline = key === 'safer' ? 'border-green-400' : 'border-[#7FA6E0]';

  return (
    <figure
      data-reveal="still"
      className={cn('rounded-2xl bg-surface-navy-soft p-5 sm:p-6', className)}
    >
      <figcaption className="flex items-baseline justify-between gap-4">
        <span className="flex items-center gap-2.5 font-semibold text-white">
          <span aria-hidden="true" className={cn('h-2.5 w-2.5 rounded-full', fill)} />
          {route.name}
          <span className="sr-only">
            : {scores.length} stretches, scoring {scores.join(', ')}.
          </span>
        </span>
        <span aria-hidden="true" className="tabular text-body-sm text-navy-200">
          {at === null ? `Scores ${route.safetyScore}` : `Stretch ${at + 1} scores ${scores[at]}`}
        </span>
      </figcaption>

      <div
        aria-hidden="true"
        className="relative mt-9 flex h-28 touch-pan-y items-end gap-[3px] sm:h-36 sm:gap-1"
        onPointerMove={follow}
        onPointerDown={follow}
        onPointerLeave={() => setAt(null)}
        onPointerCancel={() => setAt(null)}
      >
        {scores.map((score, index) => (
          <span key={index} className="relative flex h-full flex-1 items-end">
            <span
              data-grow="up"
              style={{ height: `${score}%`, '--play': `${index * 35}ms` } as CSSProperties}
              className={cn(
                'block w-full rounded-t-[5px]',
                score < LOW_SCORING
                  ? cn('border-[1.5px] border-b-0 bg-surface-navy', outline)
                  : fill,
              )}
            />
            <span
              className={cn(
                'tabular pointer-events-none absolute left-1/2 -translate-x-1/2 pb-1 text-body-sm font-semibold text-white transition-opacity duration-fast',
                index === marked ? 'opacity-100' : 'opacity-0',
              )}
              style={{ bottom: `${score}%` }}
            >
              {score}
            </span>
          </span>
        ))}
        {/* The low-scoring line. */}
        <span
          className="pointer-events-none absolute inset-x-0 border-t border-dashed border-white/50"
          style={{ bottom: `${LOW_SCORING}%` }}
        />
      </div>

      <div
        aria-hidden="true"
        className="mt-3 flex justify-between border-t border-line-inverse pt-2.5 text-caption text-navy-200"
      >
        <span>Library</span>
        <span>Home</span>
      </div>
    </figure>
  );
}
