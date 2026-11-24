import React from 'react';
import { createRoot } from 'react-dom/client';

import Bootstrap from './Bootstrap.jsx';
import AppErrorBoundary from './components/AppErrorBoundary.jsx';
import './styles.css';
import './styles/design-tokens.css';
import './styles/shared-layout.css';
import './styles/shared-motion.css';
import './styles/performance.css';
import './styles/product-loader.css';
import './styles/landing-shell.css';

const container = document.getElementById('root');

if (!container) {
  throw new Error('Munnicato root element was not found');
}

createRoot(container).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <Bootstrap />
    </AppErrorBoundary>
  </React.StrictMode>,
);
