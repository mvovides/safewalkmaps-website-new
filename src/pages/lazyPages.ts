import type { Route } from '@/data/routes';
import { lazyPage, type LazyPage } from '@/lib/lazyPage';

/**
 * Every page but the home page, each in its own chunk.
 *
 * The home page carries the scroll experience, so it ships in the main bundle
 * and is not listed here.
 */
export const lazyPages: Record<Exclude<Route, '/'>, LazyPage> = {
  '/safety-score': lazyPage(async () => (await import('./SafetyScorePage')).SafetyScorePage),
  '/features': lazyPage(async () => (await import('./FeaturesPage')).FeaturesPage),
  '/about': lazyPage(async () => (await import('./AboutPage')).AboutPage),
  '/faq': lazyPage(async () => (await import('./FaqPage')).FaqPage),
  '/privacy': lazyPage(async () => (await import('./PrivacyPage')).PrivacyPage),
  '/terms': lazyPage(async () => (await import('./TermsPage')).TermsPage),
};

export const NotFoundPage = lazyPage(async () => (await import('./NotFoundPage')).NotFoundPage);

/** Fetches the code behind an address, so the page can be shown without a gap. */
export function preloadPage(pathname: string): Promise<unknown> {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === '/') return Promise.resolve();
  return (lazyPages[path as keyof typeof lazyPages] ?? NotFoundPage).preload();
}
