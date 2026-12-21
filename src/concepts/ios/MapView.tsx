import type { ReactNode } from 'react';

import { bandInk, bandOf, routeInk, type Look } from '@/components/product/ios/inks';
import { toPath, type Point } from '@/town/geometry';

import { onScreen, type Shot } from '../town/camera';
import { TownMap } from '../town/TownMap';
import { walkKeys, walks, type WalkKey } from '../town/walks';

export type MapViewProps = {
  shot: Shot;
  look: Look;
  lamps?: boolean;
  /** Drawn on the map, under the street names. */
  children?: ReactNode;
};

/** The map, held where the camera has been put. Stands in for SwiftUI's `Map(position:)`. */
export function MapView({ shot, look, lamps, children }: MapViewProps) {
  return (
    <div
      className="ios-camera"
      style={{ transform: `translate(${shot.x}px, ${shot.y}px) scale(${shot.scale})` }}
    >
      <TownMap look={look} lamps={lamps}>
        {children}
      </TownMap>
    </div>
  );
}

/** Something that stands on a point of the map and keeps its size: an `Annotation`. */
export function Pinned({ shot, at, children }: { shot: Shot; at: Point; children: ReactNode }) {
  const [x, y] = onScreen(shot, at);
  return (
    <div className="ios-pinned" style={{ transform: `translate(${x}px, ${y}px)` }}>
      {children}
    </div>
  );
}

export type RouteLinesProps = {
  look: Look;
  active: WalkKey;
  /** `resting` greys the routes that are not chosen; `each` keeps all three in colour. */
  others?: 'resting' | 'each' | 'none';
  /** Colours the chosen route by how each stretch of it scores. */
  byStretch?: boolean;
  width?: number;
};

const joined = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export function RouteLines({
  look,
  active,
  others = 'resting',
  byStretch = false,
  width = 6.5,
}: RouteLinesProps) {
  const ink = routeInk[look];
  const resting = walkKeys.filter((key) => key !== active);
  const chosen = walks[active];
  const d = toPath(chosen.line);

  return (
    <g className="ios-route" {...joined}>
      {others !== 'none' &&
        resting.map((key) => {
          const line = toPath(walks[key].line);
          const own = others === 'each';
          return (
            <g key={key} data-route={key} opacity={own ? 0.95 : 1}>
              <path d={line} stroke={ink.resting.edge} strokeWidth={width + 0.5} />
              <path
                d={line}
                stroke={own ? ink[key].line : ink.resting.line}
                strokeWidth={width - 2}
              />
            </g>
          );
        })}

      <g data-route={active}>
        <path d={d} stroke={ink[active].line} strokeWidth={width * 2.7} strokeOpacity={0.13} />
        <path
          d={d}
          stroke={look === 'night' ? '#071830' : byStretch ? '#FFFFFF' : ink[active].edge}
          strokeWidth={width + 3}
        />
        {byStretch ? (
          chosen.stretches.map((stretch, index) => (
            <path
              key={index}
              d={toPath(stretch.line)}
              stroke={bandInk[look][bandOf(stretch.score)]}
              strokeWidth={width}
              // Low-scoring stretches are broken as well as warm.
              strokeDasharray={bandOf(stretch.score) === 'low' ? '1 8.5' : undefined}
            />
          ))
        ) : (
          <path d={d} stroke={ink[active].line} strokeWidth={width} />
        )}
      </g>
    </g>
  );
}

/** Where the walker is standing. */
export function Here({ shot, at }: { shot: Shot; at: Point }) {
  return (
    <Pinned shot={shot} at={at}>
      <span className="ios-here" />
    </Pinned>
  );
}

/** Home: the pin takes the shape of the shield in the logo. */
export function HomePin({ shot, at }: { shot: Shot; at: Point }) {
  return (
    <Pinned shot={shot} at={at}>
      <svg className="ios-home-pin" viewBox="0 0 40 50" width="40" height="50" aria-hidden="true">
        <ellipse cx="20" cy="46.5" rx="6" ry="2.2" fill="rgb(4 14 32 / 0.35)" />
        <path
          d="M20 46C9 33.5 3.5 26.5 3.5 18.5A16.5 16.5 0 0 1 36.5 18.5C36.5 26.5 31 33.5 20 46Z"
          fill="#062A5E"
          stroke="#FFFFFF"
          strokeWidth="2.6"
        />
        <path
          d="M19.2 10.6a1.2 1.2 0 0 1 1.6 0l7 6.1c.6.5.2 1.4-.5 1.4h-1v5.5c0 .7-.6 1.3-1.3 1.3h-2.9v-4.3c0-.4-.3-.7-.7-.7h-2.8c-.4 0-.7.3-.7.7v4.3H15c-.7 0-1.3-.6-1.3-1.3v-5.5h-1c-.7 0-1.1-.9-.5-1.4Z"
          fill="#43E68D"
        />
      </svg>
    </Pinned>
  );
}
