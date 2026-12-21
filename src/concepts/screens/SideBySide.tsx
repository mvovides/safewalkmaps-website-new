import { useState, type ReactNode } from 'react';

import { Sheet } from '@/components/product/ios/Sheet';
import { Symbol, type SymbolName } from '@/components/product/ios/Symbol';
import { routeInk } from '@/components/product/ios/inks';
import { pointAt } from '@/town/geometry';

import { Here, HomePin, MapView, Pinned, RouteLines } from '../ios/MapView';
import { frameJourney } from '../town/camera';
import { home, start, walkKeys, walks, type Walk, type WalkKey } from '../town/walks';
import './side-by-side.css';
import type { ScreenProps } from './types';

const DETENTS = [140, 384, 586];
const SHOTS = [
  frameJourney({ top: 206, bottom: 660, left: 44, right: 46 }),
  frameJourney({ top: 200, bottom: 434, left: 44, right: 46 }),
  frameJourney({ top: 200, bottom: 434, left: 44, right: 46 }),
];

/** Where each route's time sits on it, as a share of the way along. */
const badgeAt: Record<WalkKey, number> = { fastest: 0.33, balanced: 0.6, safer: 0.66 };

type Row = { label: string; cell: (walk: Walk) => ReactNode; best: WalkKey };

const rows: Row[] = [
  { label: 'Distance', cell: (walk) => `${walk.km.toFixed(1)} km`, best: 'fastest' },
  { label: 'Low-scoring', cell: (walk) => `${walk.lowShare}%`, best: 'safer' },
  { label: 'Lowest stretch', cell: (walk) => walk.lowest, best: 'safer' },
];

const factorSymbol: Record<'plus' | 'minus' | 'flag', SymbolName> = {
  plus: 'checkmark',
  minus: 'minus',
  flag: 'info.circle',
};

function tradeOff(walk: Walk): string {
  const quickest = walks.fastest;
  if (walk.key === 'fastest') {
    const points = walks.safer.score - walk.score;
    return `The quickest of the three, and ${points} points lower than Safest.`;
  }
  return `${walk.minutes - quickest.minutes} min longer than Fastest, and ${walk.score - quickest.score} points higher.`;
}

/**
 * Concept 3. All three routes stay on screen, in the map and in a table whose columns
 * are the buttons. Pulling the sheet up adds rows, and then reasons.
 */
export function SideBySide({ walk, onWalkChange, look }: ScreenProps) {
  const [detent, setDetent] = useState(1);
  const chosen = walks[walk];
  const shot = SHOTS[detent]!;
  const ink = routeInk[look];
  const column = walkKeys.indexOf(walk);

  return (
    <>
      <MapView shot={shot} look={look} lamps={false}>
        <RouteLines look={look} active={walk} others="each" />
      </MapView>
      <Here shot={shot} at={start} />
      <HomePin shot={shot} at={home} />
      {walkKeys.map((key) => (
        <Pinned
          key={key}
          shot={shot}
          at={pointAt(walks[key].line, walks[key].length * badgeAt[key])}
        >
          <span
            className="side-badge t-footnote"
            data-chosen={key === walk || undefined}
            style={{ background: ink[key].line }}
          >
            {walks[key].minutes}
          </span>
        </Pinned>
      ))}

      <div className="side-journey ios-glass">
        <span className="side-back">
          <Symbol name="chevron.left" size={18} />
        </span>
        <div className="side-fields">
          <p>
            <span className="side-dot" />
            Library
          </p>
          <p className="semibold">
            <Symbol name="magnifyingglass" size={13} className="secondary" />
            Home
          </p>
        </div>
        <span className="side-swap">
          <Symbol name="arrow.up.arrow.down" size={16} />
        </span>
      </div>

      <Sheet detents={DETENTS} detent={detent} onDetentChange={setDetent}>
        <div className="side-table" data-open={detent > 0 || undefined}>
          <span
            className="side-highlight"
            aria-hidden="true"
            style={{ transform: `translateX(${column * 100}%)`, borderColor: ink[walk].line }}
          />
          <div className="side-heads" role="group" aria-label="Routes">
            {walkKeys.map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={key === walk}
                className="ios-press"
                onClick={() => onWalkChange(key)}
              >
                <span className="side-name t-footnote semibold">
                  <span style={{ background: ink[key].line }} />
                  {walks[key].name}
                </span>
                <span className="side-minutes">
                  <span className="t-figure">{walks[key].minutes}</span>
                  <span className="t-footnote secondary">min</span>
                </span>
                <span className="side-meter">
                  <span className="t-subheadline semibold">
                    <span className="sr-only">Safety score </span>
                    {walks[key].score}
                  </span>
                  <span className="side-track">
                    <span style={{ width: `${walks[key].score}%`, background: ink[key].line }} />
                  </span>
                </span>
              </button>
            ))}
          </div>

          <dl className="side-rows">
            {rows.map((row) => (
              <div key={row.label}>
                <dt className="t-caption secondary">{row.label}</dt>
                {walkKeys.map((key) => (
                  <dd key={key} className="t-subheadline" data-best={key === row.best || undefined}>
                    {row.cell(walks[key])}
                  </dd>
                ))}
              </div>
            ))}
          </dl>
        </div>

        <p className="side-trade t-subheadline" data-shown={detent > 0 || undefined}>
          {tradeOff(chosen)}
        </p>

        <div className="side-why" data-shown={detent === 2 || undefined}>
          <p className="t-headline">
            Why {chosen.name} scores {chosen.score}
          </p>
          <ul>
            {chosen.factors.map((factor) => (
              <li key={factor.label} data-tone={factor.tone}>
                <Symbol name={factorSymbol[factor.tone]} size={14} />
                <span className="t-subheadline">{factor.label}</span>
              </li>
            ))}
          </ul>
          <p className="t-footnote secondary">Confidence in the data: {chosen.confidence}%</p>
        </div>

        <span className="ios-prominent side-start" data-shown={detent > 0 || undefined}>
          Start {chosen.name}
          <span className="side-start-time">{chosen.minutes} min</span>
        </span>
      </Sheet>
    </>
  );
}
