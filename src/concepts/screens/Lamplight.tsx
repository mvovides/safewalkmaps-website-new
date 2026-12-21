import { useState } from 'react';

import { Sheet } from '@/components/product/ios/Sheet';
import { Symbol, type SymbolName } from '@/components/product/ios/Symbol';
import { bandInk, bandOf, type Look } from '@/components/product/ios/inks';
import { describeStretch, leaveAt } from '@/data/walks';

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
import './lamplight.css';
import type { ScreenProps } from './types';

const DETENTS = [266, 414];
const SHOTS = [
  frameJourney({ top: 168, bottom: 540, left: 40, right: 44 }),
  frameJourney({ top: 172, bottom: 406, left: 40, right: 44 }),
];

type Reading = { title: string; symbol: SymbolName; level: 1 | 2 | 3; word: string };

/**
 * What the score is made of, in words. Illustrative, and in line with the reasons the
 * site already gives for each route.
 */
const readings: Record<WalkKey, Reading[]> = {
  safer: [
    { title: 'Lighting', symbol: 'lightbulb.fill', level: 3, word: 'All lit' },
    { title: 'People', symbol: 'person.2.fill', level: 3, word: 'Busier' },
    { title: 'Incidents', symbol: 'shield.lefthalf.filled', level: 3, word: 'Fewer' },
    { title: 'Reports', symbol: 'bubble.left.fill', level: 3, word: 'None' },
  ],
  balanced: [
    { title: 'Lighting', symbol: 'lightbulb.fill', level: 2, word: 'Mostly lit' },
    { title: 'People', symbol: 'person.2.fill', level: 2, word: 'Some' },
    { title: 'Incidents', symbol: 'shield.lefthalf.filled', level: 2, word: 'Average' },
    { title: 'Reports', symbol: 'bubble.left.fill', level: 3, word: 'None' },
  ],
  fastest: [
    { title: 'Lighting', symbol: 'lightbulb.fill', level: 1, word: '⅓ unlit' },
    { title: 'People', symbol: 'person.2.fill', level: 1, word: 'Very few' },
    { title: 'Incidents', symbol: 'shield.lefthalf.filled', level: 2, word: 'Average' },
    { title: 'Reports', symbol: 'bubble.left.fill', level: 2, word: 'Two' },
  ],
};

type ProfileProps = {
  walk: Walk;
  look: Look;
  picked: number;
  onPick: (index: number) => void;
};

/** The walk as bars, one to a stretch. Dragging along it moves the marker on the map. */
function Profile({ walk, look, picked, onPick }: ProfileProps) {
  const count = walk.stretches.length;
  const pick = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const share = (event.clientX - box.left) / box.width;
    onPick(Math.min(count - 1, Math.max(0, Math.floor(share * count))));
  };

  return (
    <div
      className="lamp-profile"
      role="slider"
      tabIndex={0}
      aria-label="Walk, stretch by stretch"
      aria-valuemin={1}
      aria-valuemax={count}
      aria-valuenow={picked + 1}
      aria-valuetext={`${walk.stretches[picked]!.street}, scores ${walk.stretches[picked]!.score}`}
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
      {walk.stretches.map((stretch, index) => (
        <span
          key={index}
          data-picked={index === picked || undefined}
          style={{
            height: `${12 + ((stretch.score - 30) / 65) * 88}%`,
            background: bandInk[look][bandOf(stretch.score)],
          }}
        />
      ))}
    </div>
  );
}

/**
 * Concept 2. The score leads and everything else explains it: the route is coloured by
 * how each stretch scores, and the same stretches stand as bars in the sheet.
 */
export function Lamplight({ walk, onWalkChange, look }: ScreenProps) {
  const chosen = walks[walk];
  const [detent, setDetent] = useState(1);
  const [choice, setChoice] = useState<{ walk: WalkKey; index: number } | null>(null);
  const shot = SHOTS[detent]!;
  // Until someone picks a stretch, show the lowest one: a good score should not hide it.
  const picked = choice?.walk === walk ? choice.index : lowestStretch(chosen);
  const stretch = chosen.stretches[picked]!;
  const isLowest = stretch.score === chosen.lowest;

  return (
    <>
      <MapView shot={shot} look={look}>
        <RouteLines look={look} active={walk} others="none" byStretch width={7.5} />
      </MapView>
      <Here shot={shot} at={start} />
      <HomePin shot={shot} at={home} />
      <Pinned shot={shot} at={stretch.middle}>
        <span
          className="lamp-marker t-figure"
          style={{ background: bandInk[look][bandOf(stretch.score)] }}
        >
          {stretch.score}
        </span>
      </Pinned>

      <div className="lamp-journey ios-glass">
        <Symbol name="magnifyingglass" size={17} className="secondary" />
        <div className="min-w-0 flex-1">
          <p className="t-headline">Home</p>
          <p className="t-footnote secondary">From Library</p>
        </div>
        <span className="lamp-when">
          <Symbol name="moon.fill" size={12} />
          <span className="t-footnote semibold">{leaveAt}</span>
          <Symbol name="chevron.down" size={9} />
        </span>
      </div>

      <Sheet detents={DETENTS} detent={detent} onDetentChange={setDetent}>
        <div className="lamp-score">
          <p className="t-figure lamp-number" data-band={bandOf(chosen.score)}>
            {chosen.score}
          </p>
          <div className="min-w-0 flex-1">
            <p className="t-headline">Safety score</p>
            <p className="t-footnote secondary">
              {chosen.minutes} min · {chosen.km.toFixed(1)} km · Arrive {chosen.arrive}
            </p>
          </div>
          <Symbol name="info.circle" size={19} className="tertiary" />
        </div>

        <Profile
          walk={chosen}
          look={look}
          picked={picked}
          onPick={(index) => setChoice({ walk, index })}
        />
        <p className="lamp-caption t-footnote">
          <span className="semibold">{stretch.street}</span>
          <span className="secondary">
            {isLowest
              ? ` · Lowest stretch: ${chosen.lowestReason}`
              : ` · ${describeStretch(stretch.score)}`}
          </span>
        </p>

        <div className="lamp-more" data-shown={detent > 0 || undefined}>
          <ul className="lamp-readings">
            {readings[walk].map((reading) => (
              <li key={reading.title} data-level={reading.level}>
                <Symbol name={reading.symbol} size={17} />
                <span className="t-footnote semibold">{reading.word}</span>
                <span className="t-caption secondary">{reading.title}</span>
              </li>
            ))}
          </ul>

          <div className="lamp-routes" role="group" aria-label="Routes">
            {walkKeys.map((key) => (
              <button
                key={key}
                type="button"
                className="ios-press"
                aria-pressed={key === walk}
                onClick={() => onWalkChange(key)}
              >
                <span className="t-figure">{walks[key].score}</span>
                <span className="t-caption">{walks[key].name}</span>
              </button>
            ))}
          </div>
        </div>

        <span className="ios-prominent lamp-start">
          <Symbol name="figure.walk" size={18} />
          Start walking
        </span>
      </Sheet>
    </>
  );
}
