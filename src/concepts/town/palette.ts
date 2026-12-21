/**
 * The inks a concept's map is drawn with, by day and by night.
 *
 * The route colours run from the site's blue for the quickest walk to its green for
 * the highest-scoring one, with a teal halfway, so the colour of a line says where it
 * sits between the two.
 */
export type Look = 'day' | 'night';

export const mapInk = {
  day: {
    ground: '#ECF1F6',
    building: '#DBE4EE',
    buildingEdge: '#CBD7E4',
    road: '#FFFFFF',
    roadEdge: '#D5DFEA',
    park: '#CDE9D5',
    path: '#A9CDB4',
    tree: '#B0D9BC',
    water: '#B4D6F0',
    label: '#4A5F7E',
    labelHalo: '#FFFFFF',
    parkLabel: '#2E7A4E',
    waterLabel: '#3C6F9E',
    place: '#44597A',
  },
  night: {
    ground: '#0A1D3C',
    building: '#122C54',
    buildingEdge: '#1B3A69',
    road: '#234375',
    roadEdge: '#0A1D3C',
    park: '#0A2733',
    path: '#1F4A4A',
    tree: '#103440',
    water: '#050F22',
    label: '#A9BEDD',
    labelHalo: '#0A1D3C',
    parkLabel: '#6FB79A',
    waterLabel: '#5C82B4',
    place: '#A9BEDD',
  },
} as const;

export const routeInk = {
  day: {
    fastest: { line: '#4F7FCB', edge: '#2F5CA6' },
    balanced: { line: '#1D9FA4', edge: '#0E767B' },
    safer: { line: '#18B56C', edge: '#0B7F4B' },
    resting: { line: '#8FA5C2', edge: '#FFFFFF' },
  },
  night: {
    fastest: { line: '#7FA9EC', edge: '#0A2148' },
    balanced: { line: '#4CCBC6', edge: '#0A2148' },
    safer: { line: '#35DD93', edge: '#0A2148' },
    resting: { line: '#5A7BAC', edge: '#0A1D3C' },
  },
} as const;

export type Band = 'high' | 'fair' | 'low';

/** The site draws its own line at 60; 80 splits what is above it. */
export const bandOf = (score: number): Band =>
  score >= 80 ? 'high' : score >= 60 ? 'fair' : 'low';

/** Score colours. Shape or height always says the same thing, so colour never says it alone. */
export const bandInk: Record<Look, Record<Band, string>> = {
  day: { high: '#18B56C', fair: '#E0A02E', low: '#D9643A' },
  night: { high: '#35DD93', fair: '#FFC873', low: '#FF8A66' },
};
