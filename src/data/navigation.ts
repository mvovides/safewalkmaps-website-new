/** The navigation's icons, drawn by components/navigation/navIcons.ts. */
export type NavIcon = 'home' | 'score' | 'features' | 'about' | 'faq';

export type NavLink = {
  label: string;
  /** Absolute path to the page this links to. */
  path: string;
  /** The phone menu's second line: what is on the page, in a few words. */
  hint: string;
  icon: NavIcon;
};

/**
 * The landing page, which leads both navigations.
 *
 * Kept out of `navLinks`, which is the four detail pages: the header puts the
 * two together in `primaryLinks`.
 */
export const homeLink: NavLink = {
  label: 'Home',
  path: '/',
  hint: 'Compare walking routes',
  icon: 'home',
};

export const navLinks: NavLink[] = [
  { label: 'Safety score', path: '/safety-score', hint: 'What goes into a score', icon: 'score' },
  { label: 'Features', path: '/features', hint: 'What we are building', icon: 'features' },
  { label: 'About', path: '/about', hint: 'Why SafeWalkMaps exists', icon: 'about' },
  { label: 'FAQ', path: '/faq', hint: 'Data, privacy and availability', icon: 'faq' },
];

/** Everything the header links to, in the order it shows them. */
export const primaryLinks: NavLink[] = [homeLink, ...navLinks];

export const footerColumns = [
  {
    title: 'Product',
    links: [
      { label: 'How it works', href: '/#how-it-works' },
      { label: 'Safety score', href: '/safety-score' },
      { label: 'Compare routes', href: '/#routes' },
      { label: 'Features', href: '/features' },
      { label: 'iOS waitlist', href: '/#waitlist' },
    ],
  },
  {
    title: 'About',
    links: [
      { label: 'Our mission', href: '/about' },
      { label: 'Contact', href: '/about#contact' },
      { label: 'FAQ', href: '/faq' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy policy', href: '/privacy' },
      { label: 'Terms of service', href: '/terms' },
    ],
  },
] as const;
