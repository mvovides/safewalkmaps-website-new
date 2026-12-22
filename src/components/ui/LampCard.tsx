import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

export type LampCardProps = { children: ReactNode; id?: string; className?: string };

/** A night-time panel with one lamp lit in its lower corner. */
export function LampCard({ children, id, className }: LampCardProps) {
  return (
    <div
      id={id}
      data-nav-theme="dark"
      className={cn('lamp-card on-navy rounded-3xl text-white', className)}
    >
      {children}
    </div>
  );
}
