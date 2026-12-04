import React from 'react';
import { createRoot } from 'react-dom/client';

import Bootstrap from './Bootstrap.jsx';
import {gamesPath} from './config/pilotNavigation.js';
import AppErrorBoundary from './components/AppErrorBoundary.jsx';
import './styles.css';
import './styles/design-tokens.css';
import './styles/shared-layout.css';
import './styles/shared-motion.css';
import './styles/performance.css';
import './styles/product-loader.css';
import './styles/landing-shell.css';

// Pilot deep links are translated to the existing guarded workspace router.
// Cross-application navigation stays disabled until the preview gate passes.
if (import.meta.env.VITE_MFE_DOMAIN === 'games') {
  const allowed = new Set(['playground','playground-conversation','playground-speaking','playground-words','playground-reasoning','playground-listening','playground-social','leaderboards','activity-insights']);
  const segment = window.location.pathname.split('/').filter(Boolean)[1] || 'playground';
  if (!window.location.hash && allowed.has(segment)) {
    window.history.replaceState(null, '', window.location.pathname + window.location.search + '#' + segment);
  }
}
const container = document.getElementById('root');

if (!container) {
  throw new Error('Munnicato root element was not found');
}

const initialGamesPath=import.meta.env.VITE_MFE_GATEWAY==='1'?gamesPath(window.location.hash.slice(1)):null;
if(initialGamesPath)window.location.replace(initialGamesPath+window.location.search);
else createRoot(container).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <Bootstrap />
    </AppErrorBoundary>
  </React.StrictMode>,
);
