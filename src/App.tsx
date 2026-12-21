import { Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';

import { SiteLayout } from '@/components/layout/SiteLayout';
import { useShownLocation } from '@/hooks/useShownLocation';
import { HomePage } from '@/pages/HomePage';
import { lazyPages, NotFoundPage, preloadPage } from '@/pages/lazyPages';

/** Neutral placeholder while a split route loads — no spinner flash. */
function RouteFallback() {
  return <div className="min-h-[70svh]" aria-busy="true" />;
}

export function App() {
  const shown = useShownLocation(preloadPage);

  return (
    <SiteLayout location={shown}>
      <Suspense fallback={<RouteFallback />}>
        <Routes location={shown}>
          <Route path="/" element={<HomePage />} />
          {Object.entries(lazyPages).map(([path, Page]) => (
            <Route key={path} path={path} element={<Page />} />
          ))}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </SiteLayout>
  );
}
