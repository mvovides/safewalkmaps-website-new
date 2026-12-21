import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

/** The day after: a white sheet that slides up over the night section before it. */
export function DaySheet({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn('relative z-[3] -mt-10 overflow-clip rounded-t-[2.5rem] bg-surface', className)}
    >
      {children}
    </div>
  );
}
