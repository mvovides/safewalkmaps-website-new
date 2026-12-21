import { routeInk, type Look } from '@/components/product/ios/inks';
import { toPath } from '@/town/geometry';
import { Scenery } from '@/town/Scenery';
import { see } from '@/town/tilt';

import { walkKeys, walks, type WalkKey } from './walks';

const SCREEN = { width: 393, height: 852 } as const;
const FRAME = { x: 0, y: 0, ...SCREEN };

/** What the far end of the town fades into. */
const far = { day: '#F3F7FB', night: '#071C3B' } as const;

const routePaths = Object.fromEntries(
  walkKeys.map((key) => [key, toPath(walks[key].line.map((point) => see(point).at))]),
) as Record<WalkKey, string>;

/** The town from a camera that leans over it, with the routes laid on top. */
export function TiltedTown({ look, active }: { look: Look; active: WalkKey }) {
  const routes = routeInk[look];
  const colour = far[look];
  return (
    <svg
      viewBox={`0 0 ${SCREEN.width} ${SCREEN.height}`}
      {...SCREEN}
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0 }}
    >
      <defs>
        <linearGradient id={`tilt-far-${look}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={colour} />
          <stop offset="0.35" stopColor={colour} stopOpacity="0.82" />
          <stop offset="1" stopColor={colour} stopOpacity="0" />
        </linearGradient>
      </defs>
      <Scenery look={look} frame={FRAME} />
      <g className="ios-route" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {walkKeys
          .filter((key) => key !== active)
          .map((key) => (
            <path
              key={key}
              d={routePaths[key]}
              stroke={routes[key].line}
              strokeWidth={3.5}
              strokeOpacity={0.55}
            />
          ))}
        <path
          d={routePaths[active]}
          stroke={routes[active].line}
          strokeWidth={26}
          strokeOpacity={0.12}
        />
        <path
          d={routePaths[active]}
          stroke={routes[active].line}
          strokeWidth={15}
          strokeOpacity={0.22}
        />
        <path
          d={routePaths[active]}
          stroke={look === 'night' ? '#062B2A' : routes[active].edge}
          strokeWidth={9.5}
        />
        <path d={routePaths[active]} stroke={routes[active].line} strokeWidth={7} />
        <path
          d={routePaths[active]}
          stroke="#FFFFFF"
          strokeWidth={1.8}
          strokeOpacity={look === 'night' ? 0.75 : 0.6}
        />
      </g>
      <rect width={SCREEN.width} height={250} fill={`url(#tilt-far-${look})`} />
    </svg>
  );
}
