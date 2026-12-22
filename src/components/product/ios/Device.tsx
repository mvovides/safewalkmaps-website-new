import type { ReactNode } from 'react';

import { leaveAt } from '@/data/walks';

import type { Look } from './inks';
import './ios.css';

export type DeviceProps = {
  /** What the picture shows, for anyone who cannot see it. */
  label: string;
  look: Look;
  children: ReactNode;
  className?: string;
  /** The clock in the status bar. */
  time?: string;
  /** Off for a screen that only shows: it is then one picture with the label as its text. */
  interactive?: boolean;
};

function StatusBar({ time }: { time: string }) {
  return (
    <div className="ios-status" aria-hidden="true">
      <span className="ios-status-time">{time}</span>
      <span className="ios-status-glyphs">
        <svg viewBox="0 0 18 12" width="18" height="12" fill="currentColor">
          <rect x="0" y="7.6" width="3" height="4.4" rx="0.9" />
          <rect x="5" y="5.2" width="3" height="6.8" rx="0.9" />
          <rect x="10" y="2.7" width="3" height="9.3" rx="0.9" />
          <rect x="15" y="0" width="3" height="12" rx="0.9" />
        </svg>
        <svg viewBox="0 0 17 12" width="17" height="12" fill="currentColor">
          <path d="M8.5 2.6c2.3 0 4.4.9 6 2.4.1.1.3.1.4 0l1.2-1.2c.1-.1.1-.3 0-.5A11 11 0 0 0 8.5.2 11 11 0 0 0 .9 3.3c-.1.2-.1.4 0 .5l1.2 1.2c.1.1.3.1.4 0a8.7 8.7 0 0 1 6-2.4Z" />
          <path d="M8.5 6.5c1.3 0 2.5.5 3.4 1.3.1.1.3.1.4 0l1.2-1.2c.1-.1.1-.4 0-.5a7.3 7.3 0 0 0-10 0c-.1.1-.1.4 0 .5l1.2 1.2c.1.1.3.1.4 0 .9-.8 2.1-1.3 3.4-1.3Z" />
          <path d="M10.9 9.1c.1.1.1.4 0 .5l-2.2 2.2c-.1.1-.3.1-.4 0L6.1 9.6c-.1-.1-.1-.4 0-.5a3.7 3.7 0 0 1 4.8 0Z" />
        </svg>
        <svg viewBox="0 0 27 13" width="27" height="13">
          <rect
            x="0.5"
            y="0.5"
            width="23.5"
            height="12"
            rx="3.8"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.38"
          />
          <rect x="2" y="2" width="15.5" height="9" rx="2.5" fill="currentColor" />
          <path d="M25.3 4.5v4.2a2.3 2.3 0 0 0 0-4.2Z" fill="currentColor" fillOpacity="0.42" />
        </svg>
      </span>
    </div>
  );
}

/**
 * An iPhone, drawn at 421 × 880 with a 393 × 852 screen, then scaled to the width it is
 * given. Inside it one CSS pixel is one iOS point, so every number in the screens is a
 * number a SwiftUI view can use as it stands.
 */
export function Device({
  label,
  look,
  children,
  className,
  time = leaveAt,
  interactive = true,
}: DeviceProps) {
  return (
    <div
      className={`ios-device-box ${className ?? ''}`}
      role={interactive ? 'group' : 'img'}
      aria-label={label}
    >
      <div className="ios-device">
        <span className="ios-button ios-button-action" aria-hidden="true" />
        <span className="ios-button ios-button-up" aria-hidden="true" />
        <span className="ios-button ios-button-down" aria-hidden="true" />
        <span className="ios-button ios-button-power" aria-hidden="true" />
        <div className="ios-screen ios" data-look={look}>
          {children}
          <span className="ios-top-fade" aria-hidden="true" />
          <StatusBar time={time} />
          <span className="ios-island" aria-hidden="true" />
          <span className="ios-home-indicator" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
