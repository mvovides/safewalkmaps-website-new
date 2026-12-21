import type { ComponentType } from 'react';

import type { Look } from '@/components/product/ios/inks';

import { Homeward } from '../screens/Homeward';
import { Lamplight } from '../screens/Lamplight';
import { Quiet } from '../screens/Quiet';
import { SideBySide } from '../screens/SideBySide';
import { Skyline } from '../screens/Skyline';
import type { ScreenProps } from '../screens/types';

export type ConceptId = 'quiet' | 'lamplight' | 'side-by-side' | 'skyline' | 'homeward';

export type Concept = {
  id: ConceptId;
  number: number;
  name: string;
  /** What kind of design it is, in the words of the brief. */
  kind: string;
  /** The idea, in one sentence. */
  idea: string;
  Screen: ComponentType<ScreenProps>;
  /** The appearance it was drawn for. Every concept works in both. */
  look: Look;
  recommended?: boolean;
  /** Short answers for the comparison table. */
  search: string;
  choosing: string;
  score: string;
  /** How much of the screen is still map when it opens. */
  map: string;
  /** Things to do with it. */
  tryIt: string[];
  strength: string;
  cost: string;
  /** What it owes to Apple Maps and Google Maps, and what is SafeWalkMaps' own. */
  borrowed: string;
  own: string;
  swiftUI: string[];
};

export const concepts: Concept[] = [
  {
    id: 'quiet',
    number: 1,
    name: 'Quiet',
    kind: 'Minimal, close to Apple Maps',
    idea: 'You choose on the map, by tapping a route’s own label. The sheet only confirms it.',
    Screen: Quiet,
    look: 'day',
    search: 'At the top of the sheet, within thumb reach',
    choosing: 'Tap a label on the map',
    score: 'One small ring',
    map: 'About three quarters',
    tryIt: ['Tap 21 min or 23 min on the map.'],
    strength: 'The least to read. Anyone who has used Apple Maps already knows it.',
    cost: 'You see one score at a time, so the trade between the routes is easy to miss.',
    borrowed: 'Apple’s floating sheet with search inside it, and time labels on the routes.',
    own: 'The score ring, the shield-shaped home pin and the one-line reason.',
    swiftUI: [
      'Map with MapPolyline and Annotation',
      '.sheet with .presentationDetents and .presentationBackgroundInteraction',
      'Gauge with .accessoryCircularCapacity',
      'Button with .glassProminent',
    ],
  },
  {
    id: 'lamplight',
    number: 2,
    name: 'Lamplight',
    kind: 'Safety first',
    idea: 'The score leads. The route is coloured by how each stretch scores, and the same stretches stand as bars below.',
    Screen: Lamplight,
    look: 'night',
    search: 'At the top, with the time you are leaving',
    choosing: 'Three tabs, labelled by score',
    score: 'The largest thing on the screen',
    map: 'About half',
    tryIt: [
      'Drag along the bars: the marker walks the route.',
      'Choose Fastest to see the unlit path across the park.',
      'Pull the sheet down to give the map more room.',
    ],
    strength: 'The best explanation of a score. A good average cannot hide a bad street.',
    cost: 'The busiest screen, and time and distance come second.',
    borrowed: 'Apple’s elevation chart for hikes, which also follows your finger.',
    own: 'Streets that light up where the records say they are lit, and the score told street by street.',
    swiftUI: [
      'One MapPolyline for each stretch',
      'Chart with BarMark and .chartXSelection',
      'Picker with .segmented, or a custom row',
      '.sheet with two .presentationDetents',
    ],
  },
  {
    id: 'side-by-side',
    number: 3,
    name: 'Side by side',
    kind: 'Route comparison',
    idea: 'All three routes stay on screen, on the map and in a table whose columns are the buttons.',
    Screen: SideBySide,
    look: 'day',
    search: 'A from-and-to card at the top',
    choosing: 'Tap a column',
    score: 'A bar under each time',
    map: 'About half; more with the sheet down',
    tryIt: [
      'Drag the sheet: times only, then the table, then the reasons.',
      'Tap a column to move the frame.',
    ],
    strength: 'The clearest answer to “what do three more minutes get me?”',
    cost: 'It reads like a table. That suits planning better than leaving in a hurry.',
    borrowed: 'Google’s from-and-to card, and its habit of keeping every route in colour.',
    own: 'Colours that run from blue for quick to green for high-scoring, and the trade put into a sentence.',
    swiftUI: [
      'Grid with GridRow',
      'matchedGeometryEffect for the frame',
      '.sheet with three .presentationDetents',
      'ProgressView with .linear',
    ],
  },
  {
    id: 'skyline',
    number: 4,
    name: 'Skyline',
    kind: 'Premium, map first',
    idea: 'No sheet. The map fills the screen, leaning towards home, and one slider runs from Fastest to Safest.',
    Screen: Skyline,
    look: 'night',
    search: 'A slim bar at the top',
    choosing: 'Slide, or tap a stop',
    score: 'A ring beside the time',
    map: 'All of it, with controls floating on top',
    tryIt: ['Drag the slider from Safest to Fastest and watch the route change.'],
    strength: 'The most striking picture, and the fewest controls.',
    cost: 'No room for reasons, no street names in the tilted view, and more work for the phone’s battery.',
    borrowed: 'Apple’s tilted 3D city and Google’s stack of round controls.',
    own: 'The slider: quick at one end, high-scoring at the other.',
    swiftUI: [
      'MapCamera with pitch and heading',
      '.mapStyle(.standard(elevation: .realistic))',
      'DragGesture with .sensoryFeedback(.selection)',
      'GlassEffectContainer and .glassEffect()',
    ],
  },
  {
    id: 'homeward',
    number: 5,
    name: 'Homeward',
    kind: 'The best of the four',
    idea: 'Three routes side by side, time first and score beneath, over a map that lights the lit streets. The weakest stretch shows without being asked.',
    Screen: Homeward,
    look: 'night',
    recommended: true,
    search: 'A floating bar at the top, with your arrival time',
    choosing: 'Tap one of three columns',
    score: 'A ring for every route, all in view',
    map: 'About two thirds',
    tryIt: [
      'Tap each route: the ribbon and the map marker move to its lowest stretch.',
      'Slide along the ribbon to walk the route.',
      'Pull the sheet up for the reasons.',
    ],
    strength: 'Answers how long, how it compares and where the weak spot is, without a tap.',
    cost: 'More on screen than Quiet, so the spacing has to hold at large text sizes.',
    borrowed: 'Apple’s floating sheet and controls; time as the headline, as both apps do it.',
    own: 'The ribbon of stretches, the lit streets and the lowest stretch named up front.',
    swiftUI: [
      'Map with MapPolyline and Annotation',
      '.sheet with two .presentationDetents',
      'Gauge with .accessoryCircularCapacity',
      'HStack of stretches with a DragGesture',
      '.glassEffect() on search and controls',
    ],
  },
];

export const conceptById = (id: string | null): Concept =>
  concepts.find((concept) => concept.id === id) ?? concepts[concepts.length - 1]!;
