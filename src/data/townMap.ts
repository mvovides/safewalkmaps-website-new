import type { RouteKey } from './city';

/**
 * Where the example walks cross the pictures of the town, in each picture's own points.
 *
 * Written by `npm run draw:town`. Change `src/town/` and run it again, not this file.
 */
export type MapPoint = readonly [x: number, y: number];

export type WalkOnMap = {
  /** The line, as path data. */
  d: string;
  /** The street under each stretch, and the middle of it. */
  stretches: ReadonlyArray<{ street: string; at: MapPoint }>;
};

// The route screen: the whole journey.
export const townFrame = { x: -75, y: -5, width: 500, height: 780 } as const;
export const startOnMap: MapPoint = [66.7, 596.7];
export const homeOnMap: MapPoint = [114.2, 237.5];

export const walksOnMap: Record<RouteKey, WalkOnMap> = {
  fastest: {
    d: 'M66.7 596.7L86.9 581.5L88.1 580.3L88.5 579.2L88.3 578L87.5 576.7L80.5 569L71.7 558.8L61.2 545.9L52.9 535L46.3 526L43.9 522.4L43.5 521.5L43 519.4L41.7 506.7L40.7 496L40.3 486.6L40.5 479.1L40.7 476.1L41.2 472.6L42.2 468.6L43.8 464.8L45.1 462.4L47.3 459.1L57.1 447.3L60.4 442.5L61.8 440.1L63.2 437.1L65.2 430.8L66 426.4L66.8 419.7L67.4 405.7L67.4 395.7L66.6 367.9L66.7 365.5L67.1 364.3L67.8 363.2L70 360.9L91.3 340.1L112.6 320L127 307.1L136.5 298.9L152.6 285.4L173.3 268.5L175.5 266.5L175.6 265.7L175.1 265.1L174.1 264.4L163.7 259.4L144.8 250.9L114.2 237.5',
    stretches: [
      { street: 'Station Road', at: [87.6, 580.8] },
      { street: 'Library Lane', at: [59.3, 543.4] },
      { street: 'Meadow Park path', at: [41.5, 504.7] },
      { street: 'Meadow Park path', at: [43.5, 465.3] },
      { street: 'Meadow Park path', at: [64.9, 432] },
      { street: 'Meadow Park path', at: [67.4, 397.7] },
      { street: 'Meadow Park path', at: [66.7, 365.7] },
      { street: 'Albion Road', at: [90.8, 340.6] },
      { street: 'Albion Road', at: [115.3, 317.6] },
      { street: 'Albion Road', at: [139.7, 296.2] },
      { street: 'Albion Road', at: [163.7, 276.3] },
      { street: 'Market Street', at: [161.5, 258.5] },
      { street: 'Market Street', at: [129.7, 244.4] },
    ],
  },
  balanced: {
    d: 'M66.7 596.7L86.9 581.5L88.1 580.3L88.5 579.2L88.3 578L87.5 576.7L80.5 569L69.2 555.8L61.2 545.9L55.2 538.1L44.7 523.7L44.2 522.6L44.2 521.7L44.7 520.9L45.8 520.1L81.8 500.9L96 493.1L110.9 484.6L125.3 476L141.8 465.3L154.6 456.3L161.9 450.8L162.9 449.7L163.3 448.5L162.9 447.4L161.7 446.2L152.6 439.1L130.2 421L126.2 417.6L125.4 416.7L125.1 415.8L125.3 415L126 414.1L134.1 406.7L143.8 397.1L145.6 394.4L146.1 393L146.3 381.1L146.2 369.9L145.9 360.9L144.8 346.1L143.5 334.1L142.6 327.6L141.3 319.1L137.9 300.2L138.1 298.2L138.7 297.2L140.5 295.5L173.3 268.5L175.5 266.5L175.6 265.7L175.1 265.1L174.1 264.4L163.7 259.4L144.8 250.9L114.2 237.5',
    stretches: [
      { street: 'Station Road', at: [83, 584.3] },
      { street: 'Library Lane', at: [69.2, 555.7] },
      { street: 'Library Lane', at: [47.2, 527.2] },
      { street: 'Park Row', at: [71.2, 506.5] },
      { street: 'Park Row', at: [103.8, 488.7] },
      { street: 'Park Row', at: [134.2, 470.3] },
      { street: 'Park Row', at: [161.7, 451] },
      { street: 'Priory Road', at: [140.6, 429.4] },
      { street: 'Chapel Street', at: [132.2, 408.4] },
      { street: 'Mill Lane', at: [146.2, 386.1] },
      { street: 'Mill Lane', at: [145.9, 361.7] },
      { street: 'Mill Lane', at: [144, 338.5] },
      { street: 'Mill Lane', at: [140.8, 316.6] },
      { street: 'Albion Road', at: [139.9, 296.1] },
      { street: 'Albion Road', at: [158.6, 280.5] },
      { street: 'Market Street', at: [175.3, 265.3] },
      { street: 'Market Street', at: [150.8, 253.6] },
      { street: 'Market Street', at: [126.2, 242.8] },
    ],
  },
  safer: {
    d: 'M66.7 596.7L92.6 577.2L109.3 565L135.5 546.4L187.6 510.3L211.6 492.9L228.4 479.8L239.3 470.7L246 464.7L257.1 453.8L266.6 443.4L272.1 436.7L275.5 432.2L281.4 423.7L283.8 420L289.5 410.3L295.1 399.6L300.5 388L305.4 376.8L307.5 371.9L307.8 370.5L307.6 369.2L307 367.9L305.8 366.7L291.9 354L273.8 336.9L251.6 316.6L239.2 306L231.7 300L220.6 291.7L213.7 286.9L206.6 282.3L196.6 276.3L191.9 273.6L178 266.3L158.4 257L114.2 237.5',
    stretches: [
      { street: 'Station Road', at: [90.3, 578.9] },
      { street: 'Station Road', at: [136.4, 545.8] },
      { street: 'Station Road', at: [180.5, 515.3] },
      { street: 'Station Road', at: [221.1, 485.6] },
      { street: 'Station Road', at: [256, 454.9] },
      { street: 'Station Road', at: [282.3, 422.4] },
      { street: 'Station Road', at: [300, 389] },
      { street: 'Market Street', at: [295.5, 357.3] },
      { street: 'Market Street', at: [264.9, 328.7] },
      { street: 'Market Street', at: [234.9, 302.6] },
      { street: 'Market Street', at: [202.7, 279.9] },
      { street: 'Market Street', at: [167.6, 261.3] },
      { street: 'Market Street', at: [131.7, 245.2] },
    ],
  },
};

/** The walking screen: on the safest walk, a little short of its first turn. */
export const walkingView = {
  frame: { x: 0, y: 0, width: 393, height: 852 },
  here: [214, 580],
  facing: 29,
  behind:
    'M-485.6 1137.4L-431.8 1098.5L-390.2 1068.8L-355.9 1044.6L-301 1006.3L-234.1 960.4L-99.8 869.3L-71.2 849.7L-39.4 827.5L-13.9 809.3L5.9 794.9L28.8 777.7L50.3 761L63 750.8L81.2 735.7L104.6 715L117 703.4L128.2 692.4L143.2 676.8L156.9 661.4L161.2 656.3L167.9 648.1L182.3 629.3L190.3 617.9L197.8 606.6L207.5 591.1L214 580',
  ahead:
    'M214 580L226.1 558.3L239.2 533.6L240 531L239.7 528.6L238.4 526.3L235.9 524.2L203.3 500.9L163.4 471.6L141.2 455.6L128.2 446.5L115.7 438L101.7 428.8L86.7 419.5L75.1 412.7L54.5 401.6L43.4 396.1L29.6 389.7L15.7 383.7L-1 377.1L-11.9 373.1L-28.3 367.4L-46.3 361.5L-83.4 350.3L-148.9 331.3',
  home: [-148.9, 331.3],
  metresToTurn: 120,
  kmToGo: 1,
  nextStreet: 'Market Street',
} as const;
