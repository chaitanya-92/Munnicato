import React from 'react';
import {createRoot} from 'react-dom/client';
import WorkspaceRuntime from '../../../src/WorkspaceRuntime.jsx';
import AppErrorBoundary from '../../../src/components/AppErrorBoundary.jsx';
import Routes from '../../../src/components/workspace/domains/AssessmentsRoutes.jsx';
import {load as loadOwn} from '../../../src/config/domain-loaders/assessments.js';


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
const navigation=domainNavigation('assessments');
const loadRoute=route=>{
 if(domainForRoute(route)!=='assessments')return Promise.resolve(null);
 const parent=parentView(route);
 
 
 return loadOwn(parent);
};
const prefetch=domainPrefetch(loadRoute);
export function mountDomain(container,route){
 uiStore.dispatch(uiActions.setView(route));
 applyDocumentTheme();
 createRoot(container).render(<React.StrictMode><AppErrorBoundary><WorkspaceRuntime Routes={Routes} loadRoute={loadRoute} prefetchRoute={prefetch}  standalone pilotEnabled transferPractice {...navigation}/></AppErrorBoundary></React.StrictMode>);
}
