import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

/**
 * The day after: a white sheet that slides up over the night section before it.
 *
 * A link to its first section lands a little way into the sheet. Landing on its
 * very edge would leave the night section under the header, and the header dark.
 */
export function DaySheet({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'relative z-[3] -mt-10 overflow-clip rounded-t-[2.5rem] bg-surface',
        '[&>section:first-child]:-scroll-mt-4',
        className,
      )}
    >
      {children}
    </div>
  );
}
