/**
 * What the opening shows at each scroll position.
 *
 * Every value is a function of the scroll position alone, never of what was on
 * screen before. That is what lets the story run backwards, and what makes a
 * hard flick land on the right frame.
 */

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** 0 before `from`, 1 after `to`, eased between. */
export function smoothstep(from: number, to: number, value: number): number {
  const t = clamp01((value - from) / (to - from));
  return t * t * (3 - 2 * t);
}

export type Frame = {
  /** Share of the safer walk covered, 0–1. The direct walk keeps the same pace. */
  walked: number;
  /** Daylight 0, night 1. */
  night: number;
  /** The page counts as dark: text and navigation switch to their night colours. */
  isNight: boolean;
  lineOne: number;
  lineTwo: number;
  cue: number;
  /** Time of day shown in the stage, in minutes after midnight. */
  minutes: number;
};

/** 17:20, when it is still light; 23:41, the time on the phone in the hero. */
const CLOCK_FROM = 17 * 60 + 20;
const CLOCK_TO = 23 * 60 + 41;

export function frameAt(progress: number): Frame {
  const p = clamp01(progress);
  const night = smoothstep(0.24, 0.4, p);
  return {
    walked: clamp01((p - 0.05) / 0.85),
    night,
    isNight: night > 0.42,
    // The first line has gone before the second arrives, so they never overlap,
    // and each is only ever seen on the ground it is legible against.
    lineOne: 1 - smoothstep(0.25, 0.335, p),
    lineTwo: smoothstep(0.335, 0.43, p),
    cue: 1 - smoothstep(0, 0.055, p),
    minutes: Math.round(CLOCK_FROM + (CLOCK_TO - CLOCK_FROM) * smoothstep(0.04, 0.9, p)),
  };
}

export function clockText(minutes: number): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
}
