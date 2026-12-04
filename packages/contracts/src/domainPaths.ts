import {domainForRoute,type WorkspaceDomain} from '../../../src/config/domainOwnership.js';
export const domainPrefixes:Readonly<Record<WorkspaceDomain,string>>={
 core:'/',learning:'/learn',studio:'/studio',games:'/games',assessments:'/assessments',administration:'/admin'
};
const defaults:Readonly<Record<Exclude<WorkspaceDomain,'core'>,string>>={
 learning:'vocabulary',studio:'studio',games:'playground',assessments:'daily-plan',administration:'admin'
};
// Future paths only: existing pilot still externalizes Games alone.
export function domainPath(route:string):string|null{
 const owner=domainForRoute(route);
 if(!owner)return null;
 const normalized=route==='topics'?'studio':route;
 if(owner==='core')return normalized==='welcome'?'/':'/#'+encodeURIComponent(normalized);
 if(owner==='administration')return '/admin';
 return domainPrefixes[owner]+'/'+encodeURIComponent(normalized);
}
export function ownedRouteFromPath(domain:Exclude<WorkspaceDomain,'core'>,path:string):string|null{
 const prefix=domainPrefixes[domain];
 if(path===prefix||path===prefix+'/')return defaults[domain];
 if(!path.startsWith(prefix+'/'))return null;
 const raw=path.slice(prefix.length+1).replace(/\/$/,'');
 // Reject encoded path separators, extra segments, and ambiguous encoding.
 if(!/^[a-z][a-z0-9-]*$/.test(raw)||domainForRoute(raw)!==domain)return null;
 return raw==='topics'?'studio':raw;
}
