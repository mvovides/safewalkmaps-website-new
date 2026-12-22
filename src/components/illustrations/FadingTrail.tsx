import { cn } from '@/lib/cn';

import { mapPalette } from './mapPalette';

import './fadingTrail.css';

const ink = mapPalette.night;
const route = 'M40 236H150V84H372V176H500';

/**
 * A walk that is forgotten as it happens: the walker crosses the map, and the
 * line closes up behind them. It plays once inside a reveal. Anywhere else, and
 * with reduced motion, it is the end of the walk, simply drawn.
 */
export function FadingTrail({ className }: { className?: string }) {
  const line = {
    fill: 'none',
    stroke: 'var(--brand-green-mid)',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  } as const;

  return (
    <svg
      viewBox="0 0 600 300"
      preserveAspectRatio="xMidYMid slice"
      className={cn('block h-full w-full', className)}
      style={{ background: ink.ground }}
      aria-hidden="true"
    >
      <path
        fill="none"
        stroke={ink.minor}
        strokeWidth="7"
        d="M-300 30H900M-300 130H150M372 130H900M-300 282H900M44-200V500M262-200V84M262 236V500M556-200V500"
      />
      <path
        fill="none"
        stroke={ink.major}
        strokeWidth="13"
        d="M-300 84H900M-300 236H900M-300 176H-100M372 176H900M150-200V500M372-200V500M470-200V500"
      />
      <path {...line} strokeWidth="4" strokeOpacity="0.45" strokeDasharray="1 11" d={route} />
      <path className="trail__line" {...line} strokeWidth="7" pathLength={1} d={route} />
      <g className="trail__walker">
        <circle r="22" fill="var(--brand-green-mid)" fillOpacity="0.16" />
        <circle r="10" fill="var(--brand-green-mid)" stroke={ink.ground} strokeWidth="4" />
      </g>
    </svg>
  );
}
