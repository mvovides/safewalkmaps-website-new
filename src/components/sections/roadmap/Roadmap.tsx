import { useId, type CSSProperties } from 'react';

import { mapPalette } from '@/components/illustrations/mapPalette';
import { siteConfig } from '@/lib/config';

import './roadmap.css';

const ink = mapPalette.night;

const stages = [
  { label: 'In beta', value: siteConfig.betaCities.join(' and ') },
  { label: 'Next', value: 'iPhone' },
  { label: 'Then', value: 'Wherever the data reaches' },
];

/** When each stage's words arrive, in step with the route reaching it. */
const ARRIVALS = [0, 1000, 1500];

const at = (ms: number) => ({ '--play': `${ms}ms` }) as CSSProperties;

type Point = { x: number; y: number };

type Plan = {
  className: string;
  viewBox: string;
  /** Streets running the way the plan does, and the ones that cross it. */
  along: string;
  across: string;
  /** Where the crossing streets are at full strength; they fade out from there. */
  fade: { x2: number; y2: number; peak: number };
  /** On a phone the streets start here, just above the first stop, clear of the text. */
  startsAt?: number;
  stops: [Point, Point, Point];
  walked: string;
  ahead: string;
  beyond: string;
  lamps: Point[];
};

/** The same walk drawn twice: across the page, and down the side of a phone. */
const plans: Plan[] = [
  {
    className: 'roadmap__art roadmap__art--across',
    viewBox: '0 0 1200 220',
    along: 'M-900 160H2100M-900 74H2100',
    across: 'M118 0V220M250 0V220M336 0V220M520 0V220M640 0V220M742 0V220M930 0V220M1080 0V220',
    fade: { x2: 0, y2: 220, peak: 0.45 },
    stops: [
      { x: 11, y: 160 },
      { x: 411, y: 160 },
      { x: 811, y: 160 },
    ],
    walked: 'M11 160H118V74H250V160H411',
    ahead: 'M411 160H520V74H742V160H811',
    beyond: 'M811 160H930V74H1700',
    lamps: [
      { x: 11, y: 160 },
      { x: 118, y: 118 },
      { x: 184, y: 74 },
      { x: 250, y: 118 },
      { x: 330, y: 160 },
      { x: 411, y: 160 },
    ],
  },
  {
    className: 'roadmap__art roadmap__art--down',
    viewBox: '0 0 96 384',
    along: 'M22 -36V620M66 -36V620',
    across: 'M-60 66H220M-60 114H220M-60 200H220M-60 250H220M-60 332H220',
    fade: { x2: 170, y2: 0, peak: 0 },
    startsAt: -36,
    stops: [
      { x: 22, y: 22 },
      { x: 22, y: 150 },
      { x: 22, y: 278 },
    ],
    walked: 'M22 22V66H66V114H22V150',
    ahead: 'M22 150V200H66V250H22V278',
    beyond: 'M22 278V332H66V620',
    lamps: [
      { x: 22, y: 22 },
      { x: 44, y: 66 },
      { x: 44, y: 114 },
      { x: 22, y: 150 },
    ],
  },
];

function PlanArt({ plan }: { plan: Plan }) {
  const id = useId().replace(/:/g, '');
  const line = {
    fill: 'none',
    stroke: 'rgb(var(--color-green-400))',
    strokeWidth: 6,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  } as const;

  return (
    <svg viewBox={plan.viewBox} className={plan.className} aria-hidden="true">
      <defs>
        <linearGradient
          id={`${id}-fade`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2={plan.fade.x2}
          y2={plan.fade.y2}
        >
          {plan.fade.peak > 0 && <stop offset="0" stopColor={ink.minor} stopOpacity="0" />}
          <stop offset={plan.fade.peak} stopColor={ink.minor} />
          <stop offset="1" stopColor={ink.minor} stopOpacity="0" />
        </linearGradient>
        {plan.startsAt !== undefined && (
          <linearGradient
            id={`${id}-start`}
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1={plan.startsAt}
            x2="0"
            y2="24"
          >
            <stop offset="0" stopColor={ink.minor} stopOpacity="0" />
            <stop offset="1" stopColor={ink.minor} />
          </linearGradient>
        )}

        <radialGradient id={`${id}-lamp`}>
          <stop offset="0" stopColor="var(--lamp)" stopOpacity="0.7" />
          <stop offset="0.4" stopColor="var(--lamp)" stopOpacity="0.24" />
          <stop offset="1" stopColor="var(--lamp)" stopOpacity="0" />
        </radialGradient>
      </defs>

      <path d={plan.across} stroke={`url(#${id}-fade)`} strokeWidth="10" />
      <path
        d={plan.along}
        stroke={plan.startsAt === undefined ? ink.minor : `url(#${id}-start)`}
        strokeWidth="12"
      />

      {/* Lit where it already works. The streets ahead are still dark. */}
      {plan.lamps.map(({ x, y }, index) => (
        <circle
          key={`${x}-${y}`}
          data-light
          style={at(150 + index * 170)}
          cx={x}
          cy={y}
          r="38"
          fill={`url(#${id}-lamp)`}
        />
      ))}

      <path
        {...line}
        data-light
        style={at(1700)}
        strokeOpacity="0.3"
        strokeDasharray="1 12"
        d={plan.beyond}
      />
      <path
        {...line}
        data-light
        style={at(1250)}
        strokeOpacity="0.75"
        strokeDasharray="1 12"
        d={plan.ahead}
      />
      <path
        {...line}
        data-draw
        style={at(150)}
        pathLength={1}
        strokeDasharray="1"
        d={plan.walked}
      />

      {plan.stops.map(({ x, y }, index) => (
        <circle
          key={`${x}-${y}`}
          data-light
          style={at(ARRIVALS[index] ?? 0)}
          cx={x}
          cy={y}
          r="8"
          fill={index === 0 ? 'rgb(var(--color-green-400))' : 'rgb(var(--color-surface-navy))'}
          stroke={index === 0 ? '#fff' : 'rgb(var(--color-green-400))'}
          strokeWidth={index === 0 ? 4 : 3}
        />
      ))}
    </svg>
  );
}

/**
 * Where SafeWalkMaps is and where it is going, as a walk: lit streets where it
 * already runs, a dotted line through the dark ones it has not reached.
 */
export function Roadmap() {
  return (
    <div data-reveal="still" className="roadmap">
      {plans.map((plan) => (
        <PlanArt key={plan.className} plan={plan} />
      ))}
      <ol className="roadmap__stages">
        {stages.map(({ label, value }, index) => (
          <li key={label} data-light style={at(ARRIVALS[index] ?? 0)}>
            <p className="text-navy-200">{label}</p>
            <p className="mt-1 font-display text-display-sm font-bold text-white [text-wrap:balance]">
              {value}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
