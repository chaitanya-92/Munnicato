import React from 'react';
import {parentView,selectionFor} from '../../../config/workspaceSubroutes.js';
import {PlaygroundView,PlaygroundActivityView} from '../../../config/domain-loaders/games.js';
export default function GamesRoutes({navigation,session,studio,preferences,library}){
  const {view:route,navigate}=navigation;
  const view=parentView(route),selection=selectionFor(route);
  const {status, setVoiceBusy} = session;

  return <>
      {view==='playground'&&<PlaygroundView accountId={status?.user?.id||'guest'} key={status?.user?.id||'guest'} view={route} category={selection.category||'all'} navigate={navigate} connected={status?.connected} onPendingChange={setVoiceBusy}/>}
      {['leaderboards','activity-insights'].includes(view)&&<PlaygroundActivityView key={view+':'+(status?.user?.id||'guest')} leaderboard={view==='leaderboards'} navigate={navigate} connected={status?.connected}/>}
  </>;
}
