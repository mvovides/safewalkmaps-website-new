import { useId } from 'react';

import { destination, getRoute, origin, parkBlock, streets, type StreetSegment } from '@/data/city';
import type { SignalId } from '@/data/signals';
import { cn } from '@/lib/cn';

import { mapPalette } from './mapPalette';
import { RouteEndpoint, RouteLine } from './RouteLine';

const ink = mapPalette.night;

/** The colour each signal is drawn in, on the map and in its key. */
const signalInk = {
  incidents: '#F2A08C',
  context: '#E3ECF8',
  footfall: '#8DB8F5',
  reports: '#FFFFFF',
} as const;

function LampGlow({ id }: { id: string }) {
  return (
    <radialGradient id={id}>
      <stop offset="0" stopColor="var(--lamp)" stopOpacity="0.75" />
      <stop offset="0.4" stopColor="var(--lamp)" stopOpacity="0.28" />
      <stop offset="1" stopColor="var(--lamp)" stopOpacity="0" />
    </radialGradient>
  );
}

/** The next few streets over, for panels wider than the city itself. */
const outskirts: StreetSegment[] = [-330, -240, -186, -96, 420, 486, 540, 640].map((x) => ({
  d: `M ${x} -60 V 470`,
  major: x === -96 || x === 486,
}));

/** Lamps along the safer route, each on its own side of the street. */
const lamps = [
  { at: [108, 336], lamp: [108, 325] },
  { at: [162, 318], lamp: [173, 318] },
  { at: [180, 256], lamp: [180, 267] },
  { at: [234, 236], lamp: [223, 236] },
  { at: [234, 186], lamp: [245, 186] },
  { at: [234, 136], lamp: [223, 136] },
  { at: [276, 112], lamp: [276, 101] },
  { at: [330, 112], lamp: [330, 123] },
] as const;

const passersBy = [
  [222, 206],
  [246, 214],
  [247, 160],
  [221, 164],
  [258, 120],
  [292, 104],
  [300, 121],
  [206, 246],
  [194, 265],
  [246, 346],
  [270, 328],
  [296, 344],
] as const;

export type KeyMapProps = {
  /** The signal being read. The others step back while it is set. */
  active?: SignalId | null;
  className?: string;
};

/** One piece of city, marked up with everything that goes into a score. */
export function KeyMap({ active = null, className }: KeyMapProps) {
  const glow = `lamp-${useId().replace(/:/g, '')}`;
  const layer = (id: SignalId) => ({
    'data-signal': id,
    className: cn(
      'transition-opacity duration-base',
      active !== null && active !== id && 'opacity-[0.12]',
    ),
  });

  return (
    <svg viewBox="0 10 396 358" className={cn('h-full w-full', className)} aria-hidden="true">
      <rect x="-600" y="-300" width="1600" height="1000" fill={ink.ground} />
      <path d={parkBlock} fill={ink.park} />
      <g fill="none">
        {[...streets, ...outskirts].map((street) => (
          <path
            key={street.d}
            // Run the cross streets on, so a wide panel shows more town and not an edge.
            d={street.d.replace(/^M -60 /, 'M -600 ').replace(/H 420$/, 'H 1000')}
            stroke={street.path ? ink.footpath : street.major ? ink.major : ink.minor}
            strokeWidth={street.path ? 2 : street.major ? 10 : 5}
            strokeDasharray={street.path ? '5 6' : undefined}
          />
        ))}
      </g>

      <g {...layer('incidents')}>
        <path
          d="M60 250 156 154M60 226 156 130M60 202 144 118M60 178 120 118M60 154 96 118M84 250 156 178M108 250 156 202M132 250 156 226"
          fill="none"
          stroke={signalInk.incidents}
          strokeWidth="1.75"
          strokeOpacity="0.75"
        />
      </g>
      <g {...layer('lighting')}>
        {lamps.map(({ at: [x, y] }) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="40" fill={`url(#${glow})`} />
        ))}
      </g>

      <g className={cn('transition-opacity duration-base', active !== null && 'opacity-40')}>
        <RouteLine d={getRoute('fastest').d} tone="alt" width={5} night />
        <RouteLine d={getRoute('safer').d} width={6} night />
      </g>

      <g {...layer('lighting')} fill="var(--lamp)">
        {lamps.map(({ lamp: [x, y] }) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="3" />
        ))}
      </g>
      <g {...layer('footfall')} fill={signalInk.footfall}>
        {passersBy.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="2.75" />
        ))}
      </g>
      <g {...layer('context')} stroke={signalInk.context} strokeWidth="2.5">
        {/* Zebra crossings, where the route changes street. */}
        <path d="M152 271h20M152 276h20M152 281h20M152 286h20" />
        <path d="M249 102v20M254 102v20M259 102v20M264 102v20" />
        <path d="M332 78h20M332 83h20M332 88h20M332 93h20" />
      </g>
      <g {...layer('reports')} fill={signalInk.reports} stroke={signalInk.reports}>
        <path d="M100 190v-22h14l-4 5.5 4 5.5h-14" strokeWidth="2" strokeLinejoin="round" />
        <path d="M300 220v-22h14l-4 5.5 4 5.5h-14" strokeWidth="2" strokeLinejoin="round" />
      </g>

      <RouteEndpoint x={origin.x} y={origin.y} kind="origin" />
      <RouteEndpoint x={destination.x} y={destination.y} kind="destination" />

      <defs>
        <LampGlow id={glow} />
      </defs>
    </svg>
  );
}

/** One entry of the key: a small piece of the same map. */
export function KeySymbol({ signal, className }: { signal: SignalId; className?: string }) {
  const glow = `lamp-${useId().replace(/:/g, '')}`;

  return (
    <svg
      viewBox="0 0 44 44"
      className={cn('h-12 w-12 rounded-xl', className)}
      style={{ background: ink.ground }}
      aria-hidden="true"
    >
      {signal === 'incidents' && (
        <path
          d="M-2 18 18-2M-2 32 32-2M-2 46 46-2M12 46 46 12M26 46 46 26"
          stroke={signalInk.incidents}
          strokeWidth="2"
        />
      )}
      {signal === 'context' && (
        <>
          <path d="M0 22H44" stroke={ink.major} strokeWidth="20" />
          <path
            d="M12 14v16M18.5 14v16M25 14v16M31.5 14v16"
            stroke={signalInk.context}
            strokeWidth="3.5"
          />
        </>
      )}
      {signal === 'lighting' && (
        <>
          <path d="M22 0V44" stroke={ink.major} strokeWidth="10" />
          <circle cx="22" cy="22" r="21" fill={`url(#${glow})`} />
          <circle cx="22" cy="22" r="4" fill="var(--lamp)" />
          <defs>
            <LampGlow id={glow} />
          </defs>
        </>
      )}
      {signal === 'footfall' && (
        <>
          <path d="M0 22H44" stroke={ink.major} strokeWidth="20" />
          <g fill={signalInk.footfall}>
            <circle cx="9" cy="18" r="2.75" />
            <circle cx="17" cy="27" r="2.75" />
            <circle cx="24" cy="17" r="2.75" />
            <circle cx="31" cy="26" r="2.75" />
            <circle cx="37" cy="18" r="2.75" />
          </g>
        </>
      )}
      {signal === 'reports' && (
        <path
          d="M15 34V11h15l-4 5.5 4 5.5H15"
          fill={signalInk.reports}
          stroke={signalInk.reports}
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}
