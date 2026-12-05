import {ownedRouteFromPath,domainPath} from '../../../packages/contracts/src/domainPaths.ts';
import {mountDomain} from './runtime.jsx';
const container=document.getElementById('root');
if(!container)throw new Error('Missing Assessments root');
const route=ownedRouteFromPath('assessments',window.location.pathname);
if(!route){container.textContent='This Assessments page does not exist.';}
else{
 const canonical=domainPath(route);
 if(canonical&&canonical!==window.location.pathname)window.history.replaceState(null,'',canonical+window.location.search);
 mountDomain(container,route);
}
