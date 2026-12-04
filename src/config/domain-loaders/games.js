import {createViewRegistry} from './createViewRegistry.js';
const loadPlaygroundView=import.meta.env.VITE_MFE_GATEWAY==='1'?null:()=>import('../../views/PlaygroundView.jsx');
const loadPlaygroundActivityView=import.meta.env.VITE_MFE_GATEWAY==='1'?null:()=>import('../../views/PlaygroundActivityView.jsx');
const registry=createViewRegistry({
  ...(import.meta.env.VITE_MFE_GATEWAY==='1'?{}:{
  'playground':loadPlaygroundView,
  'activity-insights':loadPlaygroundActivityView,
  'leaderboards':loadPlaygroundActivityView
  })
});
export const load=registry.load;
export const PlaygroundView=registry.component('playground');
export const PlaygroundActivityView=registry.component('activity-insights');
