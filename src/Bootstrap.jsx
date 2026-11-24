import LandingShell from './components/landing/LandingShell.jsx';
import ProductLoader from './components/ui/ProductLoader.jsx';
import React, { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { request } from './lib/api.js';
import { uiStore, uiActions } from './store/uiStore.js';
import { applyDocumentTheme } from './lib/themePreference.js';
import { isView } from './config/navigation.js';

const loadLanding = () => import('./views/LandingPage.jsx');
const Landing = lazy(loadLanding);
const Workspace = lazy(() => import('./App.jsx'));
const initialHash = () => window.location.hash.slice(1);
const initialMode = () =>
  initialHash() === 'welcome'
    ? 'public'
    : import.meta.env.PROD && !initialHash()
      ? 'checking'
      : 'workspace';

function StartupFallback() {
  return (
    <ProductLoader variant="screen" label="Preparing Munnicato" />
  );
}

export default function Bootstrap() {
  const [mode, setMode] = useState(initialMode);
  const [status, setStatus] = useState(null);
  useLayoutEffect(() => { if (mode === 'workspace') applyDocumentTheme(uiStore.getState().theme); }, [mode]);
  useEffect(() => {
    if (mode === 'workspace') return;
    let active = true;
    const enter = (route) => {
      uiStore.dispatch(uiActions.setView(isView(route) && route !== 'welcome' ? route : 'studio'));
      setMode('workspace');
    };
    const onHash = () => {
      if (initialHash() && initialHash() !== 'welcome') enter(initialHash());
    };
    window.addEventListener('hashchange', onHash);
    window.addEventListener('popstate', onHash);
    // Begin the public route bundle and session probe in parallel.
    if (mode === 'checking') void loadLanding().catch(() => {});
    request('/api/status')
      .then((data) => {
        if (!active) return;
        setStatus(data);
        if (mode === 'checking') {
          if (data?.connected) enter('studio');
          else setMode('public');
        }
      })
      .catch(() => {
        if (active && mode === 'checking') setMode('public');
      });
    return () => {
      active = false;
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('popstate', onHash);
    };
  }, [mode === 'workspace']);
  const open = useCallback((route) => {
    if (!isView(route) || route === 'welcome') return;
    uiStore.dispatch(uiActions.setView(route));
    window.history.pushState(null, '', '#' + route);
    setMode('workspace');
  }, []);
  const openWorkspace = useCallback(() => open('studio'), [open]);
  const openVoice = useCallback(() => open('voice'), [open]);
  return (
    <Suspense fallback={mode === 'workspace' ? <StartupFallback /> : <LandingShell><StartupFallback /></LandingShell>}>
      {mode === 'workspace' ? (
        <Workspace />
      ) : mode === 'checking' ? (
        <LandingShell><StartupFallback /></LandingShell>
      ) : (
        <LandingShell>
          <Landing
            connected={Boolean(status?.connected)}
            onOpenWorkspace={openWorkspace}
            onOpenVoice={openVoice}
            onOpenDestination={open}
          />
        </LandingShell>
      )}
    </Suspense>
  );
}
