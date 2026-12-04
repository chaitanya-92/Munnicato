import {createContext,useContext} from 'react';
// Navigation chrome must not import any domain's lazy route registry.
export const RoutePrefetchContext=createContext(()=>{});
export const useRoutePrefetch=()=>useContext(RoutePrefetchContext);
