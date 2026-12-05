import React,{useCallback,useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {request} from '../../../src/lib/api.js';
import {applyDocumentTheme,LIGHT_THEME} from '../../../src/lib/themePreference.js';
import {AUTH_ERRORS} from '../../../src/config/authErrors.js';
import AdministrationRoute from '../../../src/components/workspace/domains/AdministrationRoute.jsx';
import PrivateAccessGate from '../../../src/components/PrivateAccessGate.jsx';
import SessionStartup from '../../../src/components/workspace/SessionStartup.jsx';
import AppErrorBoundary from '../../../src/components/AppErrorBoundary.jsx';
import useAccountHeartbeat from '../../../src/hooks/useAccountHeartbeat.js';
import './styles.css';
import '../../../src/styles/design-tokens.css';
import '../../../src/styles/shared-layout.css';
import '../../../src/styles/shared-motion.css';
import '../../../src/styles/performance.css';
import '../../../src/styles/product-loader.css';
import '../../../src/styles/landing-shell.css';

function AdministrationRuntime(){
 const [status,setStatus]=useState(null);
 const [checking,setChecking]=useState(true);
 const [sessionError,setSessionError]=useState('');
 const [error,setError]=useState('');
 const [signingOut,setSigningOut]=useState(false);
 const sequence=useRef(0),logoutLock=useRef(false);
 const load=useCallback(async()=>{
  const id=++sequence.current;
  setChecking(true);setSessionError('');setStatus(null);
  try{
   const data=await request('/api/status');
   if(typeof data?.connected!=='boolean'||(data.connected&&(typeof data.user?.id!=='string'||!data.user.id)))throw Error('Invalid session response');
   if(id===sequence.current)setStatus(data);
  }catch{if(id===sequence.current)setSessionError('The service is temporarily unavailable.');}
  finally{if(id===sequence.current)setChecking(false);}
 },[]);
 useEffect(()=>{void load();return()=>{sequence.current++;};},[load]);
 useEffect(()=>{
  const url=new URL(location.href),code=url.searchParams.get('auth_error');
  if(code){setError(AUTH_ERRORS[code]||'Sign-in failed. Please retry.');url.searchParams.delete('auth_error');history.replaceState(null,'',url);}
 },[]);
 useAccountHeartbeat(status?.connected,status?.user?.id,load);
 const logout=async()=>{
  if(logoutLock.current)return;
  logoutLock.current=true;setSigningOut(true);
  try{
   await request('/api/logout',{method:'POST'});
   sequence.current++;setStatus(null);location.replace('/#welcome');
  }catch{setError('Sign out failed. Please retry.');}
  finally{logoutLock.current=false;setSigningOut(false);}
 };
 const navigate=route=>{if(route==='studio'&&!logoutLock.current)location.assign('/studio/studio');};
 if(checking||sessionError||signingOut)return <SessionStartup theme={LIGHT_THEME} error={sessionError} retry={load}/>;
 if(!status?.connected)return <PrivateAccessGate status={status} destination="admin" error={error} retry={load}/>;
 return <AdministrationRoute status={status} theme={LIGHT_THEME} navigate={navigate} logout={logout} error={error} message="" dismissToast={()=>setError('')}/>;
}
export function mountAdministration(container){
 applyDocumentTheme();
 createRoot(container).render(<React.StrictMode><AppErrorBoundary><AdministrationRuntime/></AppErrorBoundary></React.StrictMode>);
}
