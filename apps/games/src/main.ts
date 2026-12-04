import {gameRouteFromPath, isGameRoute, type GameRoute} from '@munnicato/contracts';
import {mountGames} from './runtime.jsx';

const container=document.getElementById('root');
if(!container)throw new Error('Missing Games root');
const pathRoute=gameRouteFromPath(window.location.pathname);
const hash=window.location.hash.slice(1);
const initialRoute:GameRoute|undefined=pathRoute&&(isGameRoute(hash)?hash:pathRoute);
if(!initialRoute){
  // Do not accidentally mount a private page on an unowned route.
  container.textContent='This Games page does not exist.';
}else{
  window.history.replaceState(null,'','/games/'+initialRoute+window.location.search);
  mountGames(container,initialRoute);
}
