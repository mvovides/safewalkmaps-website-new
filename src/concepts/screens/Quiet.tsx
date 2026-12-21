import { ScoreRing } from '@/components/product/ios/ScoreRing';
import { Symbol } from '@/components/product/ios/Symbol';
import { routeInk } from '@/components/product/ios/inks';
import { pointAt } from '@/town/geometry';

import { Here, HomePin, MapView, Pinned, RouteLines } from '../ios/MapView';
import { frameJourney } from '../town/camera';
import { home, start, walkKeys, walks, type WalkKey } from '../town/walks';
import './quiet.css';
import type { ScreenProps } from './types';

const SHOT = frameJourney({ top: 142, bottom: 590, left: 44, right: 44 });

/** Where each route's label hangs: a share of the way along it, and on which side. */
const labels: Record<WalkKey, { along: number; side: 'left' | 'right' | 'below' }> = {
  fastest: { along: 0.33, side: 'left' },
  balanced: { along: 0.56, side: 'right' },
  safer: { along: 0.27, side: 'below' },
};

/**
 * Concept 1. The choice is made on the map, by tapping a route's own label, so the
 * sheet has one thing left to say and one button.
 */
export function Quiet({ walk, onWalkChange, look }: ScreenProps) {
  const chosen = walks[walk];
  const extra = chosen.minutes - walks.fastest.minutes;

  return (
    <>
      <MapView shot={SHOT} look={look} lamps={false}>
        <RouteLines look={look} active={walk} />
      </MapView>
      <Here shot={SHOT} at={start} />
      <HomePin shot={SHOT} at={home} />

      <div role="group" aria-label="Routes on the map">
        {walkKeys.map((key) => {
          const { line, length, name, minutes } = walks[key];
          return (
            <Pinned key={key} shot={SHOT} at={pointAt(line, length * labels[key].along)}>
              <button
                type="button"
                className="quiet-label ios-press"
                data-side={labels[key].side}
                aria-pressed={key === walk}
                onClick={() => onWalkChange(key)}
              >
                <span className="t-subheadline semibold">{minutes} min</span>
                <span className="t-caption">{name}</span>
              </button>
            </Pinned>
          );
        })}
      </div>

      <div className="quiet-controls ios-glass" aria-hidden="true">
        <Symbol name="square.2.layers.3d" size={19} />
        <Symbol name="location" size={18} />
      </div>

      <div className="quiet-sheet ios-sheet ios-glass">
        <span className="ios-grabber" aria-hidden="true" />
        <div className="quiet-search">
          <Symbol name="magnifyingglass" size={16} className="secondary" />
          <span>Home</span>
          <span className="quiet-clear">
            <Symbol name="xmark" size={9} />
          </span>
        </div>
        <div className="quiet-answer">
          <ScoreRing score={chosen.score} color={routeInk[look][walk].line} size={54} weight={5} />
          <div className="min-w-0 flex-1">
            <p className="t-title">{chosen.minutes} min</p>
            <p className="t-subheadline secondary">
              {chosen.km.toFixed(1)} km · Arrive {chosen.arrive}
            </p>
          </div>
          <span className="quiet-go">Go</span>
        </div>
        <p className="quiet-why t-footnote secondary">
          {chosen.summary}
          {extra > 0 && ` ${extra} min longer than Fastest.`}
        </p>
      </div>
    </>
  );
}
