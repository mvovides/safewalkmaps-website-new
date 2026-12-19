import { ChevronDown } from 'lucide-react';

import { SHIELD_PATH, SHIELD_VIEWBOX, ShieldMark } from '@/components/brand/ShieldMark';
import { getRoute } from '@/data/city';
import { cn } from '@/lib/cn';

import './journey.css';

const fastest = getRoute('fastest');
const safer = getRoute('safer');

/** One painting of the town. Both hold the same streets; only the light differs. */
function Town({ tone }: { tone: 'day' | 'night' }) {
  return (
    <div
      className={cn('journey-town', `journey-town-${tone}`)}
      data-scene={tone}
      aria-hidden="true"
    >
      <svg data-scene="town">
        <path data-part="blocks" className="town-blocks" />
        <path data-part="windows" className="town-windows" />
        <path data-part="river" className="town-river" />
        <path data-part="park" className="town-park" />
        <path data-part="trees" className="town-trees" />
        <path data-part="streets" className="town-streets" />
        <path data-part="main-streets" className="town-streets town-main" />
        <path data-part="footpath" className="town-footpath" />
      </svg>
    </div>
  );
}

function Walk({ name }: { name: 'fastest' | 'safer' }) {
  return (
    <>
      <path data-scene={`${name}-casing`} className="walk-casing" />
      <path data-scene={name} className={`walk-line walk-${name}`} />
    </>
  );
}

type TagProps = { name: string; side: 'left' | 'right'; title?: string; children: string };

function Tag({ name, side, title, children }: TagProps) {
  return (
    <div data-scene={`tag-${name}`} className="journey-tag" data-side={side} aria-hidden="true">
      <p>
        {title && <b>{title}</b>}
        {children}
      </p>
    </div>
  );
}

/**
 * The opening: two walks home from the same door, as evening turns to night.
 *
 * Only the markup lives here. `startScene` draws the town and the two lines into
 * it and ties them to the scroll position; see scene.ts.
 */
export function Journey() {
  return (
    <div className="journey-stage" data-scene="stage">
      <Town tone="day" />
      <Town tone="night" />

      <svg className="journey-routes" data-scene="routes" aria-hidden="true">
        <defs>
          <radialGradient id="journey-lamp">
            <stop offset="0" stopColor="#FFC873" stopOpacity={0.62} />
            <stop offset="0.45" stopColor="#FFC873" stopOpacity={0.2} />
            <stop offset="1" stopColor="#FFC873" stopOpacity={0} />
          </radialGradient>
        </defs>
        <g data-scene="lamps" />
        <Walk name="fastest" />
        <Walk name="safer" />
        <g data-scene="stop" className="journey-stop">
          <circle r={17} className="stop-halo" />
          <circle r={7.5} className="stop-ring" />
        </g>
        <circle data-scene="fork" r={5} className="journey-fork" />
        <circle data-scene="fastest-walker" r={6} className="walker walk-fastest" />
        <circle data-scene="safer-walker" r={7} className="walker walk-safer" />
      </svg>

      <div className="journey-opening">
        <p data-scene="clock" className="journey-clock tabular" aria-hidden="true">
          17:20
        </p>
        <div className="journey-lines">
          <p data-scene="line-one" className="journey-line journey-line-one">
            Navigation knows the fastest way.
          </p>
          <p data-scene="line-two" className="journey-line journey-line-two">
            It does not always know how the walk feels.
          </p>
        </div>
        <div data-scene="shield" className="journey-shield">
          <ShieldMark />
          {/* The navy shield needs an edge once the ground is navy too. */}
          <svg data-scene="outline" viewBox={SHIELD_VIEWBOX} aria-hidden="true">
            <path d={SHIELD_PATH} />
          </svg>
        </div>
        <a data-scene="cue" href="#hero" className="journey-cue">
          Keep scrolling
          <ChevronDown aria-hidden="true" strokeWidth={2.25} />
        </a>
      </div>

      <Tag name="fastest" side="left" title={fastest.name}>{`${fastest.minutes} min`}</Tag>
      <Tag name="safer" side="right" title={safer.name}>{`${safer.minutes} min`}</Tag>
      <Tag name="dark" side="left">
        Unlit path, few people
      </Tag>
      <Tag name="lit" side="right">
        Lit, busier streets
      </Tag>
    </div>
  );
}
