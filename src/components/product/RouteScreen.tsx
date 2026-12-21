import { useState } from 'react';

import type { RouteKey } from '@/data/city';
import { walksOnMap } from '@/data/townMap';
import { describeStretch, lowestStretch, walkKeys, walks, type Walk } from '@/data/walks';

import { bandInk, bandOf, routeInk } from './ios/inks';
import { ScoreRing } from './ios/ScoreRing';
import { Sheet } from './ios/Sheet';
import { Symbol, type SymbolName } from './ios/Symbol';
import './route-screen.css';
import { Pinned, TownView, type Shot } from './TownView';

/** Low, for choosing a route; high, for reading why it scores what it scores. */
const DETENTS = [286, 476];

/** With the sheet low, the whole journey fits between the search field and the sheet. */
const JOURNEY: Shot = { x: 31, y: -36, scale: 0.95 };

/** With it high there is room for part of the walk, so the camera goes to the stretch in hand. */
const CLOSER = { x: 57, scale: 0.8, lookAt: 300, highest: 0, lowest: -138 } as const;

const closerOn = (y: number): Shot => ({
  x: CLOSER.x,
  y: Math.min(CLOSER.highest, Math.max(CLOSER.lowest, CLOSER.lookAt - y * CLOSER.scale)),
  scale: CLOSER.scale,
});

const factorSymbol: Record<'plus' | 'minus' | 'flag', SymbolName> = {
  plus: 'checkmark',
  minus: 'minus',
  flag: 'info.circle',
};

const ink = routeInk.night;

type StripProps = {
  walk: Walk;
  picked: number;
  onPick: (index: number) => void;
};

/** The walk as one ribbon of streets. Slide along it and a marker follows on the map. */
function Strip({ walk, picked, onPick }: StripProps) {
  const count = walk.scores.length;
  const pick = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const share = (event.clientX - box.left) / box.width;
    onPick(Math.min(count - 1, Math.max(0, Math.floor(share * count))));
  };

  return (
    <div
      className="route-strip"
      role="slider"
      tabIndex={0}
      aria-label="Walk, stretch by stretch"
      aria-valuemin={1}
      aria-valuemax={count}
      aria-valuenow={picked + 1}
      aria-valuetext={`${walksOnMap[walk.key].stretches[picked]!.street}, scores ${walk.scores[picked]}`}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        pick(event);
      }}
      onPointerMove={(event) => event.buttons > 0 && pick(event)}
      onKeyDown={(event) => {
        const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
        if (!step) return;
        event.preventDefault();
        onPick(Math.min(count - 1, Math.max(0, picked + step)));
      }}
    >
      {walk.scores.map((score, index) => (
        <span
          key={index}
          data-picked={index === picked || undefined}
          data-band={bandOf(score)}
          style={{ background: bandInk.night[bandOf(score)] }}
        />
      ))}
    </div>
  );
}

export type RouteScreenProps = {
  route: RouteKey;
  onRouteChange: (route: RouteKey) => void;
};

/**
 * The app's main screen: which way home?
 *
 * The town leans away from the walker with its lit streets showing. The three walks sit
 * side by side with time first and the score beneath, and the chosen one shows its weakest
 * stretch without being asked. Pulling the sheet up says why it scores what it scores.
 *
 * Choosing a route, the sheet and the ribbon of stretches work. Search, the map buttons
 * and Start are drawn, and are not offered to a keyboard or a screen reader as controls.
 */
export function RouteScreen({ route, onRouteChange }: RouteScreenProps) {
  const chosen = walks[route];
  const { stretches } = walksOnMap[route];
  const [detent, setDetent] = useState(0);
  const [choice, setChoice] = useState<{ route: RouteKey; index: number }>();
  // A stretch picked on one walk means nothing on another, so each starts at its lowest.
  const picked = choice?.route === route ? choice.index : lowestStretch(chosen);
  const stretch = stretches[picked]!;
  const score = chosen.scores[picked]!;
  const isLowest = score === chosen.lowest;
  const shot = detent === 0 ? JOURNEY : closerOn(stretch.at[1]);

  return (
    <>
      <TownView shot={shot} active={route}>
        <Pinned shot={shot} at={stretch.at}>
          <span className="route-marker" style={{ borderColor: bandInk.night[bandOf(score)] }} />
        </Pinned>
      </TownView>

      <div className="route-search ios-glass">
        <Symbol name="magnifyingglass" size={17} className="secondary" />
        <span className="t-headline">Home</span>
        <span className="t-subheadline secondary route-arrive">Arrive {chosen.arrive}</span>
      </div>

      <div className="route-controls ios-glass" aria-hidden="true">
        <span className="t-subheadline semibold">2D</span>
        <Symbol name="location" size={18} />
      </div>

      <Sheet detents={DETENTS} detent={detent} onDetentChange={setDetent}>
        <div className="route-walks" role="group" aria-label="Routes">
          <span
            className="route-highlight"
            aria-hidden="true"
            style={{ transform: `translateX(${walkKeys.indexOf(route) * 100}%)` }}
          >
            <span style={{ borderColor: ink[route].line }} />
          </span>
          {walkKeys.map((key) => (
            <button
              key={key}
              type="button"
              className="ios-press"
              aria-pressed={key === route}
              onClick={() => onRouteChange(key)}
            >
              <span className="t-footnote semibold route-name">{walks[key].name}</span>
              <span className="route-minutes">
                <span className="t-figure">{walks[key].minutes}</span>
                <span className="t-footnote secondary">min</span>
              </span>
              <span className="route-meta">
                <ScoreRing score={walks[key].score} color={ink[key].line} size={34} weight={3.5} />
                <span className="t-caption secondary">{walks[key].km.toFixed(1)} km</span>
              </span>
            </button>
          ))}
        </div>

        <div className="route-walk">
          <Strip walk={chosen} picked={picked} onPick={(index) => setChoice({ route, index })} />
          <p className="t-footnote route-caption">
            <span>
              <span className="semibold">{stretch.street}</span>
              <span className="secondary">
                {isLowest
                  ? `, ${chosen.lowestReason}`
                  : `, ${describeStretch(score).toLowerCase()}`}
              </span>
            </span>
            <span className="semibold route-stretch-score">
              {isLowest && <span className="secondary">Lowest </span>}
              {score}
            </span>
          </p>
        </div>

        <div className="route-why" data-shown={detent > 0 || undefined}>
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

        <span className="ios-prominent route-start">
          <Symbol name="figure.walk" size={18} />
          Start walking
        </span>
      </Sheet>
    </>
  );
}
