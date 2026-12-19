import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

/** A night-time panel with one lamp lit in its lower corner. */
export function LampCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      data-nav-theme="dark"
      className={cn('lamp-card on-navy rounded-3xl text-white', className)}
    >
      {children}
    </div>
  );
}
