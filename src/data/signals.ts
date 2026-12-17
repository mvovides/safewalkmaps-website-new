/**
 * What goes into a safety score, and how much each part counts.
 *
 * Weights are the defaults from the SafeWalkMaps routing specification (v1):
 * crime 0.30, lighting 0.22, CCTV 0.12, crowd density 0.12 and community reports
 * 0.10, with roadworks and street context making up the rest. CCTV, closures and
 * street context are shown as one signal because that is how the app shows them.
 */
export type SignalId = 'incidents' | 'context' | 'lighting' | 'footfall' | 'reports';

export type Signal = {
  id: SignalId;
  title: string;
  /** Share of the score, as a percentage. */
  weight: number;
  body: string;
  /** The honest limit of this particular signal. */
  caveat: string;
};

/** Heaviest first. */
export const signals: Signal[] = [
  {
    id: 'incidents',
    title: 'Recent incidents',
    weight: 30,
    body: 'Published police data, matched to the day and hour you are walking.',
    caveat:
      'Read as areas, never as single reports. It shows what was reported, not everything that happens.',
  },
  {
    id: 'context',
    title: 'Street context',
    weight: 26,
    body: 'Crossings, pavement width, closures and published CCTV coverage.',
    caveat: 'How much of this is published varies a lot from one council to the next.',
  },
  {
    id: 'lighting',
    title: 'Street lighting',
    weight: 22,
    body: 'Council records of which streets are lit. Counts for more after dark.',
    caveat: 'A lamp that is recorded as working is not always working.',
  },
  {
    id: 'footfall',
    title: 'Foot traffic',
    weight: 12,
    body: 'How busy a street usually is at the time you set off.',
    caveat: 'Patterns come from the past, so a one-off event can throw them.',
  },
  {
    id: 'reports',
    title: 'Community reports',
    weight: 10,
    body: 'A broken light or a blocked pavement. Anonymous, and fades in about a month.',
    caveat: 'One person’s view of a street, so no single report moves a score much.',
  },
];
