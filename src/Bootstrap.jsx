import LandingShell from './components/landing/LandingShell.jsx';
import ProductLoader from './components/ui/ProductLoader.jsx';
import SessionStartup from './components/workspace/SessionStartup.jsx';
import React, { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { request } from './lib/api.js';
import { uiStore, uiActions } from './store/uiStore.js';
import { applyDocumentTheme } from './lib/themePreference.js';
import { isView } from './config/navigation.js';
import {gamesPath} from './config/pilotNavigation.js';

const loadLanding = () => import('./views/LandingPage.jsx');
const Landing = lazy(loadLanding);
const Workspace = lazy(() => import('./App.jsx'));
const initialHash = () => window.location.hash.slice(1);
const initialMode = () =>
  (!initialHash() || initialHash() === 'welcome')
    ? 'public'
    : import.meta.env.PROD && !initialHash()
      ? 'checking'
      : 'workspace';

function StartupFallback() {
  return (
    <ProductLoader variant="screen" label="Preparing Munnicato" />
  );
}

const QuickPractice = lazy(() => import('./views/QuickPractice.jsx'));

export default function Bootstrap() {
  // The standalone exercise uses scripted prompts and local media only.
  // Keep it separate from the signed-in workspace and its session probe.
  if (/^\/speak\/?$/.test(window.location.pathname)) {
    return <Suspense fallback={<StartupFallback />}><QuickPractice /></Suspense>;
  }
  return <SessionBootstrap />;
}

function SessionBootstrap() {
  const [mode, setMode] = useState(initialMode);
  const [status, setStatus] = useState(null);
  const [sessionError,setSessionError]=useState('');
  const [retryVersion,setRetryVersion]=useState(0);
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
        if(typeof data?.connected!=='boolean')throw Error('Invalid session response');
        setStatus(data);
        if (mode === 'checking') {
          if (data?.connected) enter('studio');
          else setMode('public');
        }
      })
      .catch(() => {
        if(active&&mode==='checking')setSessionError('The service is temporarily unavailable.');
      });
    return () => {
      active = false;
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('popstate', onHash);
    };
  }, [mode === 'workspace',retryVersion]);
  const open = useCallback((route) => {
    if (!isView(route) || route === 'welcome') return;
    const path=import.meta.env.VITE_MFE_GATEWAY==='1'?gamesPath(route):null;
    if(path){window.location.assign(path);return;}
    uiStore.dispatch(uiActions.setView(route));
    window.history.pushState(null, '', '#' + route);
    setMode('workspace');
  }, []);
  const openWorkspace = useCallback(() => open('studio'), [open]);
  const openVoice = useCallback(() => open('voice'), [open]);
  return (
    <Suspense fallback={mode === 'workspace' ? <StartupFallback /> : null}>
      {mode === 'workspace' ? (
        <Workspace />
      ) : mode === 'checking' ? (
        <SessionStartup theme={uiStore.getState().theme} error={sessionError} retry={()=>{setSessionError('');setRetryVersion(n=>n+1);}}/>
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
