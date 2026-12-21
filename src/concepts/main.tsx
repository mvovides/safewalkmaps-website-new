import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import '@fontsource-variable/inter/wght.css';
import '../styles/index.css';
import { ConceptsPage } from './ConceptsPage';

const container = document.getElementById('root');
if (!container) throw new Error('Root element #root was not found in concepts.html');

createRoot(container).render(
  <StrictMode>
    <ConceptsPage />
  </StrictMode>,
);
