import { useState } from 'react';

import { ScoreRing } from '@/components/product/ios/ScoreRing';
import { Sheet } from '@/components/product/ios/Sheet';
import { Symbol, type SymbolName } from '@/components/product/ios/Symbol';
import { bandInk, bandOf, routeInk, type Look } from '@/components/product/ios/inks';
import { describeStretch } from '@/data/walks';

import { Here, HomePin, MapView, Pinned, RouteLines } from '../ios/MapView';
import { frameJourney } from '../town/camera';
import {
  home,
  lowestStretch,
  start,
  walkKeys,
  walks,
  type Walk,
  type WalkKey,
} from '../town/walks';
import './homeward.css';
import type { ScreenProps } from './types';

const DETENTS = [286, 476];
const SHOTS = [
  frameJourney({ top: 176, bottom: 484, left: 42, right: 46 }),
  frameJourney({ top: 178, bottom: 346, left: 42, right: 46 }),
];

const factorSymbol: Record<'plus' | 'minus' | 'flag', SymbolName> = {
  plus: 'checkmark',
  minus: 'minus',
  flag: 'info.circle',
};

type StripProps = {
  walk: Walk;
  look: Look;
  picked: number;
  onPick: (index: number | null) => void;
};

/** The walk as one ribbon of streets. Slide along it and a marker follows on the map. */
function Strip({ walk, look, picked, onPick }: StripProps) {
  const count = walk.stretches.length;
  const pick = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const share = (event.clientX - box.left) / box.width;
    onPick(Math.min(count - 1, Math.max(0, Math.floor(share * count))));
  };
  const stretch = walk.stretches[picked]!;

  return (
    <div
      className="home-strip"
      role="slider"
      tabIndex={0}
      aria-label="Walk, stretch by stretch"
      aria-valuemin={1}
      aria-valuemax={count}
      aria-valuenow={picked + 1}
      aria-valuetext={`${stretch.street}, scores ${stretch.score}`}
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
      {walk.stretches.map((part, index) => (
        <span
          key={index}
          data-picked={index === picked || undefined}
          data-band={bandOf(part.score)}
          style={{ background: bandInk[look][bandOf(part.score)] }}
        />
      ))}
    </div>
  );
}

/**
 * Concept 5, the recommendation. The map leads and lights the streets that are lit; the
 * three walks sit side by side with time first; and the chosen one shows its weakest
 * stretch without being asked. Everything longer is one pull away.
 */
export function Homeward({ walk, onWalkChange, look }: ScreenProps) {
  const chosen = walks[walk];
  const ink = routeInk[look];
  const [detent, setDetent] = useState(0);
  const [choice, setChoice] = useState<{ walk: WalkKey; index: number | null }>();
  const shot = SHOTS[detent]!;
  const picked = (choice?.walk === walk ? choice.index : null) ?? lowestStretch(chosen);
  const stretch = chosen.stretches[picked]!;
  const isLowest = stretch.score === chosen.lowest;

  return (
    <>
      <MapView shot={shot} look={look}>
        <RouteLines look={look} active={walk} width={7} />
      </MapView>
      <Here shot={shot} at={start} />
      <Pinned shot={shot} at={stretch.middle}>
        <span
          className="home-marker"
          data-band={bandOf(stretch.score)}
          style={{ borderColor: bandInk[look][bandOf(stretch.score)] }}
        />
      </Pinned>
      <HomePin shot={shot} at={home} />

      <div className="home-top">
        <div className="home-search ios-glass">
          <Symbol name="magnifyingglass" size={17} className="secondary" />
          <span className="t-headline">Home</span>
          <span className="t-subheadline secondary home-arrive">Arrive {chosen.arrive}</span>
        </div>
      </div>

      <div className="home-controls ios-glass" aria-hidden="true">
        <Symbol name="square.2.layers.3d" size={19} />
        <Symbol name="location" size={18} />
      </div>

      <Sheet detents={DETENTS} detent={detent} onDetentChange={setDetent}>
        <div className="home-walks" role="group" aria-label="Routes">
          <span
            className="home-highlight"
            aria-hidden="true"
            style={{ transform: `translateX(${walkKeys.indexOf(walk) * 100}%)` }}
          >
            <span style={{ borderColor: ink[walk].line }} />
          </span>
          {walkKeys.map((key) => (
            <button
              key={key}
              type="button"
              className="ios-press"
              aria-pressed={key === walk}
              onClick={() => onWalkChange(key)}
            >
              <span className="t-footnote semibold home-name">{walks[key].name}</span>
              <span className="home-minutes">
                <span className="t-figure">{walks[key].minutes}</span>
                <span className="t-footnote secondary">min</span>
              </span>
              <span className="home-meta">
                <ScoreRing score={walks[key].score} color={ink[key].line} size={34} weight={3.5} />
                <span className="t-caption secondary">{walks[key].km.toFixed(1)} km</span>
              </span>
            </button>
          ))}
        </div>

        <div className="home-walk">
          <Strip
            walk={chosen}
            look={look}
            picked={picked}
            onPick={(index) => setChoice({ walk, index })}
          />
          <p className="t-footnote home-caption">
            <span>
              <span className="semibold">{stretch.street}</span>
              <span className="secondary">
                {isLowest
                  ? `, ${chosen.lowestReason}`
                  : `, ${describeStretch(stretch.score).toLowerCase()}`}
              </span>
            </span>
            <span className="semibold home-stretch-score">
              {isLowest && <span className="secondary">Lowest </span>}
              {stretch.score}
            </span>
          </p>
        </div>

        <div className="home-why" data-shown={detent > 0 || undefined}>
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

        <span className="ios-prominent home-start">
          <Symbol name="figure.walk" size={18} />
          Start walking
        </span>
      </Sheet>
    </>
  );
}
