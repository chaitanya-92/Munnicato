import {domainForRoute} from '../../../src/config/domainOwnership.js';
export type Domain = 'core' | 'learning' | 'studio' | 'games' | 'assessments' | 'administration';
export const gameRoutes = ['playground','playground-conversation','playground-speaking','playground-words','playground-reasoning','playground-listening','playground-social','cet-arcade','cet-grammar','cet-sentence-correction','cet-vocabulary','cet-para-jumbles','cet-fill-in-the-blanks','rc-master','leaderboards','activity-insights'] as const;
export type GameRoute = typeof gameRoutes[number];
export function isGameRoute(value: string): value is GameRoute {
 return gameRoutes.some(route => route === value);
}
export function routeOwner(route:string):Domain {
 return domainForRoute(route)??'core';
}
export function pilotPath(route:string):string {
 return isGameRoute(route) ? '/games/'+route : '/#'+encodeURIComponent(route);
}
export function gameRouteFromPath(path:string):GameRoute|undefined {
 const match=/^\/games(?:\/([^/]+))?\/?$/.exec(path);
 if(!match)return undefined;
 const route=match[1]??'playground';
 return isGameRoute(route)?route:undefined;
}
