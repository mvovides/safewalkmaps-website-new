import walking560 from '@/assets/town/walking-560.webp';
import walking800 from '@/assets/town/walking-800.webp';
import { walkingView } from '@/data/townMap';
import { walkingNow } from '@/data/walking';

import { routeInk } from './ios/inks';
import { ScoreRing } from './ios/ScoreRing';
import { Symbol } from './ios/Symbol';
import './walking-screen.css';

const { frame, here, facing, behind, ahead, metresToTurn, kmToGo, nextStreet } = walkingView;
const { walk, minutesLeft } = walkingNow;

const ink = routeInk.night;

/** The street ahead as a lit tube, and the way already walked, greyed. */
function Route() {
  const { line } = ink.safer;
  return (
    <svg
      viewBox={`${frame.x} ${frame.y} ${frame.width} ${frame.height}`}
      width={frame.width}
      height={frame.height}
      aria-hidden="true"
      className="walking-route"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={behind} stroke="#071830" strokeWidth={13} strokeOpacity={0.6} />
      <path d={behind} stroke={ink.resting.line} strokeWidth={9} />
      <path d={ahead} stroke={line} strokeWidth={36} strokeOpacity={0.12} />
      <path d={ahead} stroke={line} strokeWidth={21} strokeOpacity={0.24} />
      <path d={ahead} stroke="#062B2A" strokeWidth={14} />
      <path d={ahead} stroke={line} strokeWidth={10.5} />
      <path d={ahead} stroke="#FFFFFF" strokeWidth={2.4} strokeOpacity={0.75} />
    </svg>
  );
}

/**
 * The walking screen: what the app shows once you have set off on the Safest walk.
 *
 * One instruction at a time over the street ahead, with what is coming up said plainly
 * under it. The route's score stays on screen rather than a tap away: the whole argument
 * of the app is that you can see why it sends you this way.
 *
 * A picture of the screen: nothing on it is a control.
 */
export function WalkingScreen() {
  return (
    <>
      <img
        src={walking560}
        srcSet={`${walking560} 560w, ${walking800} 800w`}
        sizes="16rem"
        width={frame.width}
        height={frame.height}
        alt=""
        loading="lazy"
        decoding="async"
        draggable={false}
        className="walking-picture"
      />
      <Route />
      <span
        className="walking-here"
        aria-hidden="true"
        style={{ left: here[0], top: here[1], transform: `rotate(${facing}deg)` }}
      />

      <div className="walking-turn ios-glass">
        <Symbol name="arrow.turn.up.left" size={40} className="tint" />
        <p>
          <span className="t-figure walking-distance">{metresToTurn} m</span>
          <span className="t-headline">
            <span className="secondary">Turn left onto </span>
            {nextStreet}
          </span>
        </p>
      </div>

      <p className="walking-ahead ios-glass t-footnote">
        <span className="walking-pulse" aria-hidden="true" />
        Ahead is lit and busier than usual for this time.
      </p>

      <div className="walking-bar ios-glass">
        <div className="walking-trip">
          <p>
            <span className="walking-left">
              <span className="t-figure">{minutesLeft}</span>
              <span className="t-subheadline secondary">min left</span>
            </span>
            <span className="t-subheadline secondary walking-arrive">
              Arrive {walk.arrive} · {kmToGo.toFixed(1)} km to go
            </span>
          </p>
          <span className="walking-score">
            <ScoreRing score={walk.score} color={ink.safer.line} size={50} weight={4.5} />
            <span className="t-caption secondary">Safety</span>
          </span>
        </div>
        <div className="walking-actions">
          <span className="walking-share">
            <Symbol name="square.and.arrow.up" size={17} />
            Share walk
          </span>
          <span className="walking-sos">
            <Symbol name="exclamationmark.shield.fill" size={17} />
            SOS
          </span>
        </div>
      </div>
    </>
  );
}
