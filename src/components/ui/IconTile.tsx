import type { LucideIcon } from 'lucide-react';

import { cn } from '@/lib/cn';

export type IconTileProps = {
  icon: LucideIcon;
  /** Lit green, the way the phone menu marks the page you are on. */
  lit?: boolean;
  className?: string;
};

/**
 * An icon on a small raised tile, as in the phone menu. It takes its tone from
 * the surface it sits on, and is always decoration beside words.
 */
export function IconTile({ icon: Icon, lit = false, className }: IconTileProps) {
  return (
    <span className={cn('icon-tile', className)} data-lit={lit || undefined}>
      <Icon aria-hidden="true" strokeWidth={1.75} />
    </span>
  );
}
