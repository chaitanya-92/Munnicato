import React from 'react';
import {createRoot} from 'react-dom/client';
import WorkspaceRuntime from '../../../src/WorkspaceRuntime.jsx';
import AppErrorBoundary from '../../../src/components/AppErrorBoundary.jsx';
import Routes from '../../../src/components/workspace/domains/StudioRoutes.jsx';
import {load as loadOwn} from '../../../src/config/domain-loaders/studio.js';
import {load as loadAcademy} from '../../../src/config/domain-loaders/academy.js';
import useVideoStudio from '../../../src/hooks/useVideoStudio.js';
import {parentView} from '../../../src/config/workspaceSubroutes.js';
import {domainForRoute} from '../../../src/config/domainOwnership.js';
import {domainNavigation,domainPrefetch} from '../../../src/config/experimentalDomainRouting.js';
import {uiStore,uiActions} from '../../../src/store/uiStore.js';
import {applyDocumentTheme} from '../../../src/lib/themePreference.js';
import './styles.css';
import '../../../src/styles/design-tokens.css';
import '../../../src/styles/shared-layout.css';
import '../../../src/styles/shared-motion.css';
import '../../../src/styles/performance.css';
import '../../../src/styles/product-loader.css';
import '../../../src/styles/landing-shell.css';
const navigation=domainNavigation('studio');
const loadRoute=route=>{
 if(domainForRoute(route)!=='studio')return Promise.resolve(null);
 const parent=parentView(route);
 if(route==='speech-training')return Promise.all([loadOwn(parent),import('../../../src/features/pronunciation/SpeechTraining.jsx')]);
 if(["vocal-delivery"].includes(parent))return loadAcademy(parent);
 return loadOwn(parent);
};
const prefetch=domainPrefetch(loadRoute);
export function mountDomain(container,route){
 uiStore.dispatch(uiActions.setView(route));
 applyDocumentTheme();
 createRoot(container).render(<React.StrictMode><AppErrorBoundary><WorkspaceRuntime Routes={Routes} loadRoute={loadRoute} prefetchRoute={prefetch} useCapture={useVideoStudio} standalone pilotEnabled transferPractice {...navigation}/></AppErrorBoundary></React.StrictMode>);
}
