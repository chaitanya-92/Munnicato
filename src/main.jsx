import React from 'react';
import { createRoot } from 'react-dom/client';

import App from './App.jsx';
import AppErrorBoundary from './components/AppErrorBoundary.jsx';
import './styles.css';
import './styles/library-polish.css';
import './styles/ui-system.css';
import './styles/playback-fixes.css';
import './styles/interaction-polish.css';
import './styles/settings-tooltip-fixes.css';
import './styles/release-polish.css';
import './styles/reactbits-enhancements.css';
import './styles/landing.css';
import './styles/landing-v2.css';
import './styles/landing-motion.css';
import './styles/landing-experiences.css';
import './styles/final-ui-fixes.css';
import './styles/landing-refinement.css';
import './styles/landing-premium.css';
import './styles/studio-premium.css';
import './styles/premium-interactions.css';
import './styles/voice-capsule.css';
import './styles/studio-one-screen.css';
import './styles/header-dock-polish.css';
import './styles/nav-studio-refinement.css';
import './styles/conversation-atlas.css';
import './styles/landing-editorial-width.css';
import './styles/learning-studio-floating.css';
import './styles/atlas-viewport-scrollbars.css';
import './styles/question-coaching-premium.css';
import './styles/media-workspaces.css';
import './styles/pronunciation-studio.css';

const container = document.getElementById('root');

if (!container) {
  throw new Error('Munnicato root element was not found');
}

createRoot(container).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </React.StrictMode>,
);
