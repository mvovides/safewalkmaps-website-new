import { lazy, useState, type ComponentType } from 'react';

export type LazyPage = ComponentType & {
  /** Fetches the page's code ahead of showing it. Safe to call more than once. */
  preload: () => Promise<unknown>;
};

/**
 * A page split into its own chunk that can also be fetched ahead of time.
 *
 * `React.lazy` alone always shows the Suspense fallback for a moment, even when
 * the chunk is already in the browser, because it only learns that from a
 * promise. A page that has been preloaded renders straight away instead, so a
 * page transition has the real page to fade to and not an empty box.
 */
export function lazyPage(load: () => Promise<ComponentType>): LazyPage {
  let loaded: ComponentType | null = null;
  let loading: Promise<ComponentType> | null = null;

  const preload = () => {
    loading ??= load().then(
      (component) => (loaded = component),
      (error: unknown) => {
        // Let a later attempt try again: the connection may be back by then.
        loading = null;
        throw error;
      },
    );
    return loading;
  };

  const Waiting = lazy(async () => ({ default: await preload() }));

  function Page() {
    // Decided once per visit. Swapping one for the other when the chunk lands
    // would remount the page.
    const [Ready] = useState(() => loaded);
    return Ready ? <Ready /> : <Waiting />;
  }

  return Object.assign(Page, { preload });
}
