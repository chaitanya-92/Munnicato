import React from 'react';
import WorkspaceRuntime from './WorkspaceRuntime.jsx';
import PublicLanding from './components/workspace/PublicLanding.jsx';
import WorkspaceRoutes from './components/workspace/WorkspaceRoutes.jsx';
import AdministrationRoute from './components/workspace/domains/AdministrationRoute.jsx';
import {prefetchWorkspaceRoute,loadWorkspaceRoute} from './config/workspaceRoutes.js';
import useVideoStudio from './hooks/useVideoStudio.js';
import {gamesPath} from './config/pilotNavigation.js';
const pilotEnabled=import.meta.env.VITE_MFE_GATEWAY==='1';
const externalPath=route=>pilotEnabled?gamesPath(route):null;
const prepareTourRoute=route=>Promise.all([loadWorkspaceRoute(route),route==='speech-training'?import('./features/pronunciation/SpeechTraining.jsx'):Promise.resolve()]);
export default function App(){
 return <WorkspaceRuntime Routes={WorkspaceRoutes} PublicLanding={PublicLanding} AdministrationRoute={AdministrationRoute} useCapture={useVideoStudio} loadRoute={prepareTourRoute} prefetchRoute={prefetchWorkspaceRoute} pilotEnabled={pilotEnabled} externalPath={externalPath}/>;
}
