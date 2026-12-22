/**
 * The colours that carry meaning in the app, which is drawn at night.
 *
 * The route colours run from the site's blue for the quickest walk to its green for
 * the highest-scoring one, with a teal halfway, so the colour of a line says where it
 * sits between the two.
 */
export const routeInk = {
  fastest: '#7FA9EC',
  balanced: '#4CCBC6',
  safer: '#35DD93',
  /** A walk that is not the one in hand, or the part of it already walked. */
  resting: '#5A7BAC',
} as const;

export type Band = 'high' | 'fair' | 'low';

/** The site draws its own line at 60; 80 splits what is above it. */
export const bandOf = (score: number): Band =>
  score >= 80 ? 'high' : score >= 60 ? 'fair' : 'low';

/** Score colours. Shape or height always says the same thing, so colour never says it alone. */
export const bandInk: Record<Band, string> = { high: '#35DD93', fair: '#FFC873', low: '#FF8A66' };
