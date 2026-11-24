import React from 'react';
import { isView } from '../../config/navigation.js';
const LandingPage = React.lazy(() => import('../../views/LandingPage.jsx'));

export default function PublicLanding({ theme, status, navigate }) {
    return (
      <div data-theme={theme} className="landing-shell">
        <React.Suspense
          fallback={
            <div className="landing-load-skeleton" role="status">
              Loading Munnicato…
            </div>
          }
        >
          <LandingPage
            connected={Boolean(status?.connected)}
            onOpenWorkspace={() => {
              if (status?.connected) navigate('studio');
              else window.location.assign('/#studio');
            }}
            onOpenVoice={() => {
              if (status?.connected) navigate('voice');
              else window.location.assign('/#voice');
            }}
            onOpenDestination={(destination) => {
              if (!isView(destination) || destination === 'welcome') return;
              if (status?.connected) navigate(destination);
              else window.location.assign('/#' + destination);
            }}
          />
        </React.Suspense>
      </div>
    );
}
