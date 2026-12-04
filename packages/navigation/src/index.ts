import {gameRouteFromPath,isGameRoute,pilotPath} from '@munnicato/contracts';
export function initialPilotRoute(location:Pick<Location,'pathname'|'hash'>):string|undefined {
 const pathRoute=gameRouteFromPath(location.pathname);
 if(!pathRoute)return undefined;
 const hash=location.hash.slice(1);
 return isGameRoute(hash)?hash:pathRoute;
}
export function destination(route:string,enabled:boolean):string {
 return enabled?pilotPath(route):'/#'+encodeURIComponent(route);
}
export type NavigationGuard=()=>boolean;
export function navigateAcrossDomains(route:string,guard:NavigationGuard,assign:(url:string)=>void):boolean {
 if(!guard())return false;
 assign(pilotPath(route));return true;
}
