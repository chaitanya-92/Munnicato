import {lazy} from 'react';
// One promise per owned view; a failed request can be retried by the route boundary.
export function createViewRegistry(loaders){
 const promises=new Map();
 function load(route){
  const importer=loaders[route];
  if(!importer)return Promise.resolve(null);
  if(!promises.has(importer)){
   const promise=importer().catch(error=>{promises.delete(importer);throw error;});
   promises.set(importer,promise);
  }
  return promises.get(importer);
 }
 return {load,component:route=>lazy(()=>load(route))};
}
