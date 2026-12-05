import React,{lazy,Suspense,useCallback,useEffect,useLayoutEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {isGameRoute,gameRouteFromPath,pilotPath as legacyPilotPath} from '@munnicato/contracts';
import {domainPath} from '../../../packages/contracts/src/domainPaths.ts';
const all=import.meta.env.VITE_MFE_ALL_DOMAINS==='1';
const pilotPath=route=>all?domainPath(route)||legacyPilotPath(route):legacyPilotPath(route);
import {readTourStep,tourPath,settingsPath,clearPilotHandoff} from '../../../src/config/pilotHandoff.js';
import {isView} from '../../../src/config/navigation.js';
import {parentView,selectionFor} from '../../../src/config/workspaceSubroutes.js';
import {uiStore,uiActions,useUiSelector,useUiSetter} from '../../../src/store/uiStore.js';
import {request} from '../../../src/lib/api.js';
import {applyDocumentTheme} from '../../../src/lib/themePreference.js';
import {AUTH_ERRORS} from '../../../src/config/authErrors.js';
import WorkspaceShell from '../../../src/components/workspace/WorkspaceShell.jsx';
import SessionStartup from '../../../src/components/workspace/SessionStartup.jsx';
import PrivateAccessGate from '../../../src/components/PrivateAccessGate.jsx';
import WorkspaceRouteBoundary from '../../../src/components/workspace/WorkspaceRouteBoundary.jsx';
import AppErrorBoundary from '../../../src/components/AppErrorBoundary.jsx';
import ProductLoader from '../../../src/components/ui/ProductLoader.jsx';
import AppToast from '../../../src/components/AppToast.jsx';
import TooltipLayer from '../../../src/components/TooltipLayer.jsx';
import useActiveLearning from '../../../src/hooks/useActiveLearning.js';
import useAccountHeartbeat from '../../../src/hooks/useAccountHeartbeat.js';
import useToastTimeout from '../../../src/hooks/useToastTimeout.js';
import {WorkspaceEntrance} from '../../../src/components/motion/PremiumMotion.jsx';
import './styles.css';
import '../../../src/styles/design-tokens.css';
import '../../../src/styles/shared-layout.css';
import '../../../src/styles/shared-motion.css';
import '../../../src/styles/performance.css';
import '../../../src/styles/product-loader.css';
import '../../../src/styles/landing-shell.css';
import '../../../src/styles/workspace-route.css';
import '../../../src/styles/studio-interactions.css';

const loadGame=()=>import('../../../src/views/PlaygroundView.jsx');
const loadActivity=()=>import('../../../src/views/PlaygroundActivityView.jsx');
const Game=lazy(loadGame),Activity=lazy(loadActivity);
const Tour=lazy(()=>import('../../../src/components/WorkspaceSpotlightTour.jsx'));
const prepareTourRoute=route=>isGameRoute(route)?(parentView(route)==='playground'?loadGame():loadActivity()):Promise.resolve();
function prefetchRoute(route){
 if(!isGameRoute(route)||navigator.connection?.saveData||/(^|-)2g$/.test(navigator.connection?.effectiveType||''))return;
 void (parentView(route)==='playground'?loadGame():loadActivity()).catch(()=>{});
}
const blockedMessage='Finish or discard the current session, or save or cancel your changes before leaving.';
function GamesRuntime(){
 const view=useUiSelector(s=>s.view),setView=useUiSetter('setView');
 const theme=useUiSelector(s=>s.theme),motionIntensity=useUiSelector(s=>s.motionIntensity);
 const navigationMode=useUiSelector(s=>s.navigationMode),tooltipEnabled=useUiSelector(s=>s.tooltipEnabled);
 const sidebarCollapsed=useUiSelector(s=>s.sidebarCollapsed),setSidebarCollapsed=useUiSetter('setSidebarCollapsed');
 const mobileNavOpen=useUiSelector(s=>s.mobileNavOpen),setMobileNavOpen=useUiSetter('setMobileNavOpen');
 const [tourStep,setTourStep]=useState(()=>readTourStep(location.search,view));
 const [recoveryVersion,setRecoveryVersion]=useState(0);
 const [status,setStatus]=useState(null),[checking,setChecking]=useState(true),[sessionError,setSessionError]=useState('');
 const [error,setError]=useState(''),[message,setMessage]=useState(''),[capture,setCapture]=useState(false);
 const blocked=useRef(false),current=useRef(view),sequence=useRef(0);
 const [navigationBlocked,setNavigationBlocked]=useState(false);
 const [accessChanged,setAccessChanged]=useState(false);
 const setBlocked=useCallback(value=>{blocked.current=Boolean(value);setNavigationBlocked(Boolean(value));},[]);
 current.current=view;
 const load=useCallback(async()=>{
  const id=++sequence.current;
  setSessionError('');setChecking(true);
  try{
   const data=await request('/api/status');
   if(typeof data?.connected!=='boolean'||(data.connected&&!data.user?.id))throw Error('Invalid session response');
   if(id===sequence.current)setStatus(data);
  }catch{if(id===sequence.current){setStatus(null);setSessionError('The service is temporarily unavailable.');}}
  finally{if(id===sequence.current)setChecking(false);}
 },[]);
 useEffect(()=>{void load();return()=>{sequence.current++;};},[load]);
 useEffect(()=>{
  const url=new URL(location.href),code=url.searchParams.get('auth_error');
  if(code){setError(AUTH_ERRORS[code]||'Sign-in failed. Please retry.');url.searchParams.delete('auth_error');history.replaceState(null,'',url);}
  clearPilotHandoff();
 },[]);
 useActiveLearning(Boolean(status?.connected),status?.user?.id,view,capture);
 useAccountHeartbeat(Boolean(status?.connected),status?.user?.id,()=>{
  if(blocked.current){setAccessChanged(true);setError('Account access changed. Finish or discard local work before reconnecting.');}
  else void load();
 });
 useEffect(()=>{if(accessChanged&&!navigationBlocked){setAccessChanged(false);void load();}},[accessChanged,navigationBlocked,load]);
 useToastTimeout(error,message,setError,setMessage);
 const navigate=useCallback((next,step=null)=>{
  if(!isView(next))return false;
  if(next===current.current)return true;
  if(blocked.current){setError(blockedMessage);return false;}
  if(!isGameRoute(next)){location.assign(tourPath(pilotPath(next),step));return true;}
  current.current=next;setView(next);setMobileNavOpen(false);
  history.pushState(null,'',pilotPath(next));return true;
 },[setView,setMobileNavOpen]);
 useEffect(()=>{
  const onHistory=()=>{
   const next=gameRouteFromPath(location.pathname);
   if(next===current.current&&!location.hash)return;
   if(blocked.current){history.replaceState(null,'',pilotPath(current.current));setError(blockedMessage);return;}
   if(!next){location.replace(pilotPath('daily-plan'));return;}
   current.current=next;setView(next);setMobileNavOpen(false);
   if(location.hash)history.replaceState(null,'',pilotPath(next));
  };
  const onUnload=event=>{if(blocked.current){event.preventDefault();event.returnValue='';}};
  window.addEventListener('popstate',onHistory);window.addEventListener('hashchange',onHistory);window.addEventListener('beforeunload',onUnload);
  return()=>{window.removeEventListener('popstate',onHistory);window.removeEventListener('hashchange',onHistory);window.removeEventListener('beforeunload',onUnload);};
 },[setView,setMobileNavOpen]);
 useLayoutEffect(()=>{document.getElementById('home')?.scrollTo(0,0);},[view]);
 const logout=async()=>{
  if(blocked.current){setError(blockedMessage);return;}
  try{await request('/api/logout',{method:'POST'});setStatus(null);location.replace('/#welcome');}
  catch{setError('Sign out failed. Please retry.');}
 };
 if(checking||sessionError)return <SessionStartup theme={theme} error={sessionError} retry={load}/>;
 if(!status?.connected)return <PrivateAccessGate status={status} error={error} destination={view} retry={load}/>;
 return <WorkspaceShell {...{theme,motionIntensity,navigationMode,sidebarCollapsed,tooltipEnabled,view,navigate,status,logout,mobileNavOpen,setMobileNavOpen,setSidebarCollapsed}}
   prefetchRoute={prefetchRoute} tourDisabled={navigationBlocked||capture||mobileNavOpen}
   onOpenTour={()=>{if(!blocked.current)location.assign(tourPath(pilotPath('daily-plan'),0));}} onOpenSettingsCategory={category=>{if(!blocked.current)location.assign(settingsPath(category));else setError(blockedMessage);}}
   overlays={<>{tourStep!==null&&!navigationBlocked&&<Suspense fallback={null}><Tour view={view} initialStep={tourStep} loadRoute={prepareTourRoute} onStepChange={setTourStep} onClose={()=>setTourStep(null)} onFinish={()=>setTourStep(null)} onNavigate={navigate} onRetryRoute={()=>setRecoveryVersion(v=>v+1)}/></Suspense>}<AppToast error={error} message={message} onDismiss={()=>{setError('');setMessage('');}}/>{tooltipEnabled&&<TooltipLayer/>}</>}>
  <WorkspaceRouteBoundary route={view} recoveryVersion={recoveryVersion} onBack={()=>navigate('daily-plan')}>
   <Suspense fallback={<ProductLoader label="Preparing this workspace"/>}>
    <WorkspaceEntrance key={parentView(view)} className="workspace-page-frame" data-workspace-route={view} data-layout-family="dashboard" intensity={motionIntensity} disabled={navigationBlocked||tourStep!==null}>
     {parentView(view)==='playground'?<Game key={status.user.id} view={view} category={selectionFor(view).category||'all'} connected navigate={navigate} onPendingChange={setCapture} onNavigationBlockChange={setBlocked}/>:<Activity key={view+':'+status.user.id} leaderboard={view==='leaderboards'} connected navigate={navigate} onNavigationBlockChange={setBlocked}/>}
    </WorkspaceEntrance>
   </Suspense>
  </WorkspaceRouteBoundary>
 </WorkspaceShell>;
}
export function mountGames(container,initialRoute){
 uiStore.dispatch(uiActions.setView(initialRoute));
 applyDocumentTheme();
 createRoot(container).render(<React.StrictMode><AppErrorBoundary><GamesRuntime/></AppErrorBoundary></React.StrictMode>);
}
