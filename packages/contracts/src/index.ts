export type Domain = 'core' | 'learning' | 'studio' | 'games' | 'assessments' | 'administration';
export const gameRoutes = ['playground','playground-conversation','playground-speaking','playground-words','playground-reasoning','playground-listening','playground-social','leaderboards','activity-insights'] as const;
export type GameRoute = typeof gameRoutes[number];
export function isGameRoute(value: string): value is GameRoute {
 return gameRoutes.some(route => route === value);
}
export function routeOwner(route:string):Domain {
 if(isGameRoute(route)) return 'games';
 if(['studio','voice','recordings','audio-recordings','pronunciation','vocal-delivery'].includes(route)||route.startsWith('speech-')||route.startsWith('pronunciation-'))return 'studio';
 if(['journey','daily-plan','daily-extras','questions','coach'].includes(route))return 'assessments';
 if(route==='admin')return 'administration';
 if(['vocabulary','grammar','grammar-lessons','reading-academy','listening','conversation-practice','body-language','presentations','telephonic-conversations','inspirations','references'].includes(route)||route.startsWith('vocabulary-')||route.startsWith('grammar-')||route.startsWith('conversation-')||route==='word-combinations')return 'learning';
 return 'core';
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
