import { useId, type CSSProperties } from 'react';

import { cn } from '@/lib/cn';

import { mapPalette } from './mapPalette';

const ink = mapPalette.night;
const at = (ms: number) => ({ '--play': `${ms}ms` }) as CSSProperties;

/** The last few streets of a walk, ending at a door with the light on. */
export function WayHome({ className }: { className?: string }) {
  const id = useId().replace(/:/g, '');
  const line = {
    fill: 'none',
    stroke: 'rgb(var(--color-green-400))',
    strokeWidth: 7,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  } as const;

  return (
    <svg
      viewBox="0 0 560 420"
      preserveAspectRatio="xMidYMid slice"
      className={cn('block h-full w-full', className)}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`${id}-door`}>
          <stop offset="0" stopColor="var(--lamp)" stopOpacity="0.75" />
          <stop offset="0.35" stopColor="var(--lamp)" stopOpacity="0.28" />
          <stop offset="1" stopColor="var(--lamp)" stopOpacity="0" />
        </radialGradient>
        {/* The streets come out of the dark behind the words. */}
        <linearGradient id={`${id}-dark`} gradientUnits="userSpaceOnUse" x1="90" x2="330">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" />
        </linearGradient>
        <mask
          id={`${id}-mask`}
          maskUnits="userSpaceOnUse"
          x="-400"
          y="-400"
          width="1400"
          height="1200"
        >
          <rect x="-400" y="-400" width="1400" height="1200" fill={`url(#${id}-dark)`} />
        </mask>
      </defs>

      <g mask={`url(#${id}-mask)`} fill="none">
        <path
          stroke={ink.minor}
          strokeWidth="8"
          d="M-400 40H1000M-400 236H1000M-400 392H1000M60-400V800M252-400V800M500-400V800"
        />
        <path
          stroke={ink.minor}
          strokeWidth="15"
          d="M-400 136H1000M-400 320H1000M156-400V800M388-400V800"
        />
      </g>

      <circle data-light style={at(1150)} cx="428" cy="136" r="104" fill={`url(#${id}-door)`} />
      <path
        {...line}
        data-draw
        style={at(150)}
        pathLength={1}
        strokeDasharray="1"
        d="M156 320H388V136H428"
      />
      <circle
        cx="156"
        cy="320"
        r="10"
        fill="rgb(var(--color-surface-navy))"
        stroke="#fff"
        strokeWidth="5"
      />
      <circle
        data-light
        style={at(1050)}
        cx="428"
        cy="136"
        r="11"
        fill="var(--lamp)"
        stroke="rgb(var(--color-surface-navy))"
        strokeWidth="5"
      />
    </svg>
  );
}
