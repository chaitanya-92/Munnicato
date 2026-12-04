export type WorkspaceDomain='core'|'learning'|'studio'|'games'|'assessments'|'administration';
export const DOMAIN_ROOTS:Readonly<Record<WorkspaceDomain,readonly string[]>>;
export function domainForRoute(route:unknown):WorkspaceDomain|null;
