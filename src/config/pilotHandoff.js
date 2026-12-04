import {WORKSPACE_TOUR} from './workspaceTour.js';
const categories=new Set(['companion','learning','practice','voice','appearance','navigation','account']);
export function readTourStep(search,route){
 const raw=new URLSearchParams(search).get('tour');
 if(raw===null||!/^\d{1,2}$/.test(raw))return null;
 const step=Number(raw);
 return WORKSPACE_TOUR[step]?.route===route?step:null;
}
export function tourPath(path,step){
 if(!Number.isInteger(step)||!WORKSPACE_TOUR[step])return path;
 const [base,hash]=path.split('#');
 return base+(base.includes('?')?'&':'?')+'tour='+step+(hash?'#'+hash:'');
}
export function settingsPath(category){
 return '/'+(categories.has(category)?'?settings='+encodeURIComponent(category):'')+'#settings';
}
export function readSettingsCategory(search,route){
 const value=new URLSearchParams(search).get('settings');
 return route==='settings'&&categories.has(value)?value:null;
}
export function clearPilotHandoff(){
 const url=new URL(window.location.href);
 if(url.searchParams.has('tour')||url.searchParams.has('settings')){
  url.searchParams.delete('tour');url.searchParams.delete('settings');
  window.history.replaceState(window.history.state,'',url);
 }
}
