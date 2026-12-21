import type { ReactNode } from 'react';

import night1100 from '@/assets/town/night-1100.webp';
import night740 from '@/assets/town/night-740.webp';
import type { RouteKey } from '@/data/city';
import { homeOnMap, startOnMap, townFrame, walksOnMap, type MapPoint } from '@/data/townMap';
import { walkKeys } from '@/data/walks';

import { routeInk } from './ios/inks';
import { Symbol } from './ios/Symbol';
import './town-view.css';

/** Where the camera is: a map point `p` lands on the screen at `p * scale + (x, y)`. */
export type Shot = { x: number; y: number; scale: number };

/** Something that stands on a point of the map and keeps its size: an `Annotation`. */
export function Pinned({ shot, at, children }: { shot: Shot; at: MapPoint; children: ReactNode }) {
  const x = at[0] * shot.scale + shot.x;
  const y = at[1] * shot.scale + shot.y;
  return (
    <div className="ios-pinned" style={{ transform: `translate(${x}px, ${y}px)` }}>
      {children}
    </div>
  );
}

/** Any higher and the marker on its stalk would stand behind the search field and the clock. */
const MARKER_CEILING = 186;

const ink = routeInk.night;

/** The chosen walk is a lit tube; the other two stay in their own colours, further back. */
function Routes({ active }: { active: RouteKey }) {
  const { d } = walksOnMap[active];
  const { line } = ink[active];
  return (
    <g className="ios-route" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {walkKeys
        .filter((key) => key !== active)
        .map((key) => (
          <g key={key}>
            <path d={walksOnMap[key].d} stroke="#071830" strokeWidth={6} strokeOpacity={0.7} />
            <path d={walksOnMap[key].d} stroke={ink[key].line} strokeWidth={3.5} />
          </g>
        ))}
      <path d={d} stroke={line} strokeWidth={26} strokeOpacity={0.12} />
      <path d={d} stroke={line} strokeWidth={15} strokeOpacity={0.24} />
      <path d={d} stroke="#062B2A" strokeWidth={10} />
      <path d={d} stroke={line} strokeWidth={7.5} />
      <path d={d} stroke="#FFFFFF" strokeWidth={1.8} strokeOpacity={0.75} />
    </g>
  );
}

export type TownViewProps = {
  shot: Shot;
  active: RouteKey;
  /** What else stands on the map. */
  children?: ReactNode;
};

/**
 * The app's map: the town at night, leaning away from the walker, with the three walks on
 * it. Stands in for SwiftUI's `Map(position:)` with a pitched `MapCamera`.
 *
 * The town is a picture (see `scripts/draw-town.mjs`); the walks and everything standing
 * on the map are drawn over it, so they stay sharp and can change.
 */
export function TownView({ shot, active, children }: TownViewProps) {
  const { x, y, width, height } = townFrame;
  const homeInView = homeOnMap[1] * shot.scale + shot.y >= MARKER_CEILING;
  return (
    <>
      <div
        className="ios-camera"
        style={{ transform: `translate(${shot.x}px, ${shot.y}px) scale(${shot.scale})` }}
      >
        <img
          src={night740}
          srcSet={`${night740} 740w, ${night1100} 1100w`}
          sizes="23rem"
          width={width}
          height={height}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          className="town-picture"
          style={{ left: x, top: y }}
        />
        <svg
          viewBox={`${x} ${y} ${width} ${height}`}
          width={width}
          height={height}
          aria-hidden="true"
          className="town-routes"
          style={{ left: x, top: y }}
        >
          <Routes active={active} />
        </svg>
      </div>
      <span className="town-distance" aria-hidden="true" />
      <Pinned shot={shot} at={startOnMap}>
        <span className="town-here" />
      </Pinned>
      {children}
      <Pinned shot={shot} at={homeOnMap}>
        <span className="town-home" data-hidden={!homeInView || undefined}>
          <Symbol name="house.fill" size={16} />
        </span>
      </Pinned>
    </>
  );
}
