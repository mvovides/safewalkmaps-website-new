import type { Route } from './routes';

export type PageMeta = { title: string; description: string };

/**
 * The title and description of every page.
 *
 * Read in two places: by each page as it opens, and by the build, which writes
 * them into that page's own HTML file. Apps that preview a shared link never run
 * the site's JavaScript, so the file is all they see.
 *
 * No imports of values, so the build config can load it too.
 */
export const pageMeta: Record<Route, PageMeta> = {
  '/': {
    title: 'SafeWalkMaps — Safety-Aware Walking Navigation',
    description:
      'Compare walking routes on street lighting, police data, how busy the streets are and community reports, and see why each one scored the way it did. In beta, and coming to iPhone.',
  },
  '/safety-score': {
    title: 'The safety score — SafeWalkMaps',
    description:
      'What goes into a SafeWalkMaps score, how much each part counts, and what each one cannot tell you.',
  },
  '/features': {
    title: 'Features — SafeWalkMaps',
    description:
      'What we are building and testing in the SafeWalkMaps beta: directions that keep the score in view, community reports, shared walks and offline areas.',
  },
  '/about': {
    title: 'About — SafeWalkMaps',
    description:
      'Why SafeWalkMaps exists, how it treats your data, and how to get in touch. In beta in London and Sheffield.',
  },
  '/faq': {
    title: 'Frequently asked questions — SafeWalkMaps',
    description:
      'How the safety score is built, what data SafeWalkMaps uses, what it does with your location, and where the app is available.',
  },
  '/privacy': {
    title: 'Privacy policy — SafeWalkMaps',
    description:
      'How SafeWalkMaps handles location, reports and account data. Your live location is not stored, shared links expire, and reports are anonymised.',
  },
  '/terms': {
    title: 'Terms of service — SafeWalkMaps',
    description:
      'The terms covering use of SafeWalkMaps, including what a Safety Score is and what it is not.',
  },
};

export const notFoundMeta: PageMeta = {
  title: 'Page not found — SafeWalkMaps',
  description: 'That page does not exist. Head back to SafeWalkMaps.',
};
