import {WORKSPACE_SUBROUTES} from './workspaceSubroutes.js';
const games=new Set(['playground','leaderboards','activity-insights',...WORKSPACE_SUBROUTES.filter(route=>route.parent==='playground').map(route=>route.id)]);
export const isGamesRoute=route=>typeof route==='string'&&games.has(route);
export const gamesPath=route=>isGamesRoute(route)?'/games/'+route:null;
// Only trusted, allowlisted route IDs may be passed to this helper by the server.
export function workspaceReturnPath(route,enabled,authError){
 const query=authError?'?'+new URLSearchParams({auth_error:authError}).toString():'';
 return enabled&&isGamesRoute(route)?gamesPath(route)+query:'/'+query+'#'+encodeURIComponent(route);
}
