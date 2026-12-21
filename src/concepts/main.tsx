import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import '../styles/index.css';
import { ConceptsPage } from './ConceptsPage';

const container = document.getElementById('root');
if (!container) throw new Error('Root element #root was not found in concepts.html');

createRoot(container).render(
  <StrictMode>
    <ConceptsPage />
  </StrictMode>,
);
