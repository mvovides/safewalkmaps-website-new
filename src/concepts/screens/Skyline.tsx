import { useRef, useState } from 'react';

import { ScoreRing } from '@/components/product/ios/ScoreRing';
import { Symbol } from '@/components/product/ios/Symbol';
import { routeInk } from '@/components/product/ios/inks';
import { see } from '@/town/tilt';

import { TiltedTown } from '../town/TiltedTown';
import { home, start, walkKeys, walks } from '../town/walks';
import './skyline.css';
import type { ScreenProps } from './types';

const here = see(start).at;
const there = see(home).at;
const LAST = walkKeys.length - 1;

/**
 * Concept 4. No sheet: the map is the whole screen, leaning towards home, and the choice
 * is one slider from the quickest walk to the highest-scoring one.
 */
export function Skyline({ walk, onWalkChange, look }: ScreenProps) {
  const chosen = walks[walk];
  const index = walkKeys.indexOf(walk);
  const track = useRef<HTMLDivElement>(null);
  /** Where the finger holds the thumb, from 0 to the last stop; null when it is at rest. */
  const [held, setHeld] = useState<number | null>(null);
  const position = held ?? index;

  const follow = (clientX: number) => {
    const box = track.current!.getBoundingClientRect();
    const share = (clientX - box.left) / box.width;
    const at = Math.min(LAST, Math.max(0, share * walkKeys.length - 0.5));
    setHeld(at);
    const nearest = walkKeys[Math.round(at)]!;
    if (nearest !== walk) onWalkChange(nearest);
  };

  return (
    <>
      <TiltedTown look={look} active={walk} />
      <span className="sky-here" style={{ left: here[0], top: here[1] }} />
      <span className="sky-home" style={{ left: there[0], top: there[1] }}>
        <Symbol name="house.fill" size={16} />
      </span>
      <span className="sky-floor" aria-hidden="true" />

      <div className="sky-top">
        <div className="sky-search ios-glass">
          <Symbol name="magnifyingglass" size={17} className="secondary" />
          <span className="t-headline">Home</span>
        </div>
        <span className="ios-round ios-glass">
          <Symbol name="mic.fill" size={17} />
        </span>
      </div>

      <div className="sky-controls" aria-hidden="true">
        <span className="ios-round ios-glass">
          <Symbol name="location.north.fill" size={15} />
        </span>
        <span className="ios-round ios-glass t-subheadline semibold">2D</span>
        <span className="ios-round ios-glass">
          <Symbol name="location.fill" size={16} />
        </span>
      </div>

      <div className="sky-figures">
        <div>
          <p className="sky-minutes">
            <span className="t-figure">{chosen.minutes}</span>
            <span className="t-title3">min</span>
          </p>
          <p className="t-callout sky-line">
            {chosen.km.toFixed(1)} km · Arrive {chosen.arrive}
          </p>
        </div>
        <div className="sky-score">
          <ScoreRing score={chosen.score} color={routeInk[look][walk].line} size={66} weight={6} />
          <span className="t-caption semibold">Safety score</span>
        </div>
      </div>

      <div className="sky-dock">
        <div className="sky-dial ios-glass">
          <div
            ref={track}
            className="sky-track"
            role="slider"
            tabIndex={0}
            aria-label="Route, from fastest to safest"
            aria-valuemin={0}
            aria-valuemax={LAST}
            aria-valuenow={index}
            aria-valuetext={`${chosen.name}, ${chosen.minutes} minutes, safety score ${chosen.score}`}
            data-held={held !== null || undefined}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              follow(event.clientX);
            }}
            onPointerMove={(event) => event.buttons > 0 && follow(event.clientX)}
            onPointerUp={() => setHeld(null)}
            onPointerCancel={() => setHeld(null)}
            onKeyDown={(event) => {
              const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
              const next = walkKeys[index + (step ?? 0)];
              if (!step) return;
              event.preventDefault();
              if (next) onWalkChange(next);
            }}
          >
            <span
              className="sky-thumb"
              style={{
                transform: `translateX(${position * 100}%)`,
                background: routeInk[look][walk].line,
              }}
            />
            {walkKeys.map((key) => (
              <span
                key={key}
                className="sky-stop t-subheadline semibold"
                data-chosen={key === walk || undefined}
              >
                {walks[key].name}
              </span>
            ))}
          </div>
        </div>
        <span className="sky-go">
          <Symbol name="figure.walk" size={26} />
        </span>
      </div>
    </>
  );
}
