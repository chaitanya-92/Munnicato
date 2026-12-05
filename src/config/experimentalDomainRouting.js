import {domainForRoute} from './domainOwnership.js';
import {domainPath,ownedRouteFromPath} from '../../packages/contracts/src/domainPaths.ts';
import {gamesPath} from './pilotNavigation.js';
export const allDomainsEnabled=import.meta.env.VITE_MFE_ALL_DOMAINS==='1';
export function coreExternalPath(route){
 if(allDomainsEnabled){const owner=domainForRoute(route);return owner&&owner!=='core'?domainPath(route):null;}
 return import.meta.env.VITE_MFE_GATEWAY==='1'?gamesPath(route):null;
}
export function domainNavigation(domain){
 return {externalPath:route=>domainForRoute(route)===domain?null:domainPath(route),
  readRoute:()=>ownedRouteFromPath(domain,location.pathname)||'',localPath:route=>domainPath(route)};
}
export function domainPrefetch(load){
 return route=>{
  if(typeof navigator!=='undefined'&&(navigator.connection?.saveData||/(^|-)2g$/.test(navigator.connection?.effectiveType||'')))return;
  void Promise.resolve(load(route)).catch(()=>{});
 };
}
