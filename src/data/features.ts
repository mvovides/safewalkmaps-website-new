export type Feature = {
  id: 'navigation' | 'reports' | 'sharing' | 'offline' | 'sos';
  title: string;
  /** One word for it, where there is only room for one. */
  short: string;
  /** One or two sentences, for the cards on the home page. */
  summary: string;
  /** The fuller version, for the features page. */
  body: string;
};

/**
 * What the app does once you are actually walking.
 *
 * All of it is still in development and being tried in the beta, so wherever
 * these are shown, BETA_NOTE is shown with them.
 */
export const features: Feature[] = [
  {
    id: 'navigation',
    title: 'Directions that keep the score in view',
    short: 'Directions',
    summary:
      'See the next turn and the reason behind the route. If something changes ahead, you are offered a new route.',
    body: 'Turn-by-turn walking directions, with the route’s score and the reason behind it always on screen. If a new report lands on the street ahead, you are offered another route. SafeWalkMaps never changes it without asking.',
  },
  {
    id: 'reports',
    title: 'Report what the data misses',
    short: 'Reports',
    summary:
      'A light that is out, a closed pavement. Two taps, anonymous, and it helps the next person.',
    body: 'A light that is out, a pavement that is closed, an underpass that feels wrong. Two taps, anonymous, and it counts towards everyone’s routes. Each report fades as it gets older.',
  },
  {
    id: 'sharing',
    title: 'Share the walk, not your history',
    short: 'Sharing',
    summary: 'Send a link that follows you until you arrive, then stops working.',
    body: 'Send someone a link that follows you until you arrive, then stops working. There is no trail left behind, and no account needed.',
  },
  {
    id: 'offline',
    title: 'Works without a signal',
    short: 'Offline',
    summary: 'Download an area before you leave. Directions and saved scores carry on.',
    body: 'Download an area before you leave, and directions and saved scores carry on without a signal. New reports catch up when you are back online.',
  },
  {
    id: 'sos',
    title: 'SOS, for when something is wrong',
    short: 'SOS',
    summary: 'One press to alert people with your location and sound an alarm.',
    body: 'One press to alert emergency services with your location, send your emergency contacts a link to follow, and sound an alarm on your phone.',
  },
];

export const BETA_NOTE =
  'We are still building all of this, and trying it out in our beta in London and Sheffield.';

export type Scenario = {
  id: 'new-city' | 'dinner' | 'station' | 'library' | 'shift';
  title: string;
  time: string;
  body: string;
};

/** Ordinary walks, in the order a night happens. */
export const scenarios: Scenario[] = [
  {
    id: 'new-city',
    title: 'A city you do not know yet',
    time: '20:05',
    body: 'You have no local instinct to fall back on. The score and the reasons behind it stand in until you do.',
  },
  {
    id: 'dinner',
    title: 'Heading back after dinner',
    time: '21:30',
    body: 'An unfamiliar part of town and a phone on 12%. Download the area first and the directions keep working.',
  },
  {
    id: 'station',
    title: 'Walking home from the station',
    time: '22:15',
    body: 'You take the same way most nights without thinking about it. It is worth knowing if the next street over is better lit.',
  },
  {
    id: 'library',
    title: 'Leaving the library late',
    time: '23:40',
    body: 'The quickest way back cuts behind the sports hall. You can see what three more minutes on the main road buys you, and decide.',
  },
  {
    id: 'shift',
    title: 'Starting an early shift',
    time: '05:20',
    body: 'It is still dark, so lighting still counts, and streets that are busy at six in the evening are empty. The score reflects both.',
  },
];

export type PrivacyPoint = {
  id: 'location' | 'links' | 'reports' | 'account';
  title: string;
  body: string;
};

/**
 * Privacy claims. Each one is drawn from the published SafeWalkMaps privacy
 * messaging — deliberately no certifications, audits or encryption standards
 * are claimed here.
 */
export const privacyPoints: PrivacyPoint[] = [
  {
    id: 'location',
    title: 'Your live location is not stored',
    body: 'Routing runs against map and safety data, not against a record of where you have walked. There is no journey history on our servers to leak, subpoena or sell.',
  },
  {
    id: 'links',
    title: 'Shared links expire',
    body: 'Sharing a walk creates a temporary link that stops working once you arrive. It is a door you open, not one left unlocked.',
  },
  {
    id: 'reports',
    title: 'Reports are anonymous',
    body: 'A report carries a place and a time, not a person. Nothing you submit is attributable to you in anyone else’s app.',
  },
  {
    id: 'account',
    title: 'No account required',
    body: 'You can plan and walk a route without signing up for anything. The few features that need an account, such as emergency contacts, ask for one when you get there.',
  },
];
