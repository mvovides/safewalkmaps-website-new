import { useId, type CSSProperties } from 'react';

import type { Feature } from '@/data/features';
import { cn } from '@/lib/cn';

import { mapPalette } from './mapPalette';

const ink = mapPalette.night;

const route = {
  fill: 'none',
  stroke: 'var(--brand-green-mid)',
  strokeWidth: 6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

/** A route that draws itself when the reveal around the drawing plays. */
const drawn = { ...route, pathLength: 1, strokeDasharray: '1', 'data-draw': true } as const;

/** Puts a part of the drawing `ms` after the reveal. */
const after = (ms: number) => ({ '--play': `${ms}ms` }) as CSSProperties;

export type FeatureArtProps = {
  feature: Feature['id'];
  /** Keep all of the drawing in view, in a panel that is not wide enough for it. */
  whole?: boolean;
  className?: string;
};

function You({ x, y, at = 0 }: { x: number; y: number; at?: number }) {
  return (
    <circle
      data-light
      style={after(at)}
      cx={x}
      cy={y}
      r="8"
      fill="var(--brand-green-mid)"
      stroke={ink.ground}
      strokeWidth="4"
    />
  );
}

/**
 * Small night maps, one per feature. The streets run far past every edge, so a
 * panel of any shape can be filled without stretching the drawing.
 *
 * Inside a reveal each one plays once: the route is walked, the lamps come on.
 * Anywhere else it is simply drawn.
 */
export function FeatureArt({ feature, whole = false, className }: FeatureArtProps) {
  const glow = `lamp-${useId().replace(/:/g, '')}`;
  const street = { fill: 'none', stroke: ink.major, strokeWidth: 10 } as const;

  return (
    <svg
      viewBox="0 0 300 150"
      preserveAspectRatio={`xMidYMid ${whole ? 'meet' : 'slice'}`}
      className={cn('block h-full w-full', className)}
      style={{ background: ink.ground }}
      aria-hidden="true"
    >
      {feature === 'navigation' && (
        <>
          <path {...street} d="M-300 110H600M-300 42H600M70-250V400M190-250V400" />
          <path {...route} data-light style={after(900)} strokeOpacity="0.45" d="M190 78V42H280" />
          <path {...drawn} d="M20 110H190V78" />
          <You x={190} y={78} at={850} />
        </>
      )}

      {feature === 'reports' && (
        <>
          <radialGradient id={glow}>
            <stop offset="0" stopColor="var(--lamp)" stopOpacity="0.85" />
            <stop offset="0.4" stopColor="var(--lamp)" stopOpacity="0.32" />
            <stop offset="1" stopColor="var(--lamp)" stopOpacity="0" />
          </radialGradient>
          <path {...street} d="M-300 80H600M96-250V400M232-250V400" />
          {[-50, 23, 96, 242, 315].map((x, index) => (
            <g key={x} data-light style={after(150 + index * 120)}>
              <circle cx={x} cy="80" r="34" fill={`url(#${glow})`} />
              <circle cx={x} cy="80" r="3.5" fill="var(--lamp)" />
            </g>
          ))}
          {/* The lamp that is out. */}
          <circle cx="169" cy="80" r="14" fill={ink.ground} stroke="#B7C8E0" strokeWidth="2" />
          <path
            data-light
            style={after(900)}
            d="m163 74 12 12m0-12-12 12"
            stroke="#B7C8E0"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </>
      )}

      {feature === 'sharing' && (
        <>
          <path {...street} d="M-300 114H600M-300 40H600M110-250V400M230-250V400" />
          {/* Where you have been is already going. */}
          <path
            {...route}
            data-light
            style={after(250)}
            strokeWidth="4"
            strokeDasharray="1 10"
            strokeOpacity="0.6"
            d="M10 114H110V40H172"
          />
          <path {...drawn} style={after(300)} d="M172 40H230V72" />
          <You x={230} y={76} at={1100} />
        </>
      )}

      {feature === 'offline' && (
        <>
          <path {...street} d="M-300 104H600M-300 44H600M84-250V400M200-250V400" />
          <rect
            data-light
            style={after(150)}
            x="46"
            y="32"
            width="196"
            height="86"
            rx="12"
            fill="var(--brand-green-mid)"
            fillOpacity="0.12"
            stroke="var(--brand-green-mid)"
            strokeWidth="2"
            strokeDasharray="5 6"
          />
          <path {...drawn} style={after(350)} d="M66 104H200V44H224" />
        </>
      )}
    </svg>
  );
}
