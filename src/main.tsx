import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

import { App } from './App';
import { navLinks } from './data/navigation';
import { preloadPage } from './pages/lazyPages';
import './styles/index.css';

const container = document.getElementById('root');

if (!container) {
  throw new Error('Root element #root was not found in index.html');
}

createRoot(container).render(
  <StrictMode>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <App />
    </BrowserRouter>
  </StrictMode>,
);

/**
 * Once the page has loaded and the browser is quiet, fetch the pages the header
 * links to. They are small, and having them means following a link starts the
 * transition straight away. Skipped for anyone who has asked to save data.
 */
window.addEventListener('load', () => {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (connection?.saveData) return;

  const fetchPages = () => {
    // A page that fails here is simply fetched again when its link is followed.
    for (const { path } of navLinks) preloadPage(path).catch(() => {});
  };
  // Safari has no requestIdleCallback.
  if ('requestIdleCallback' in window) window.requestIdleCallback(fetchPages);
  else setTimeout(fetchPages, 1500);
});
