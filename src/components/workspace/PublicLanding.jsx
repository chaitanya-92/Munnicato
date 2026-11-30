import LandingShell from '../landing/LandingShell.jsx';
import React from 'react';
import { isView } from '../../config/navigation.js';
const LandingPage = React.lazy(() => import('../../views/LandingPage.jsx'));

export default function PublicLanding({ status, navigate }) {
  return (
    <LandingShell>
      <React.Suspense
        fallback={null}
      >
        <LandingPage
          connected={Boolean(status?.connected)}
          onOpenWorkspace={() => {
            if (status?.connected) navigate('daily-plan');
            else window.location.assign('/#daily-plan');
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
    </LandingShell>
  );
}
