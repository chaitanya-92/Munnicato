import React from 'react';
import {parentView,selectionFor} from '../../../config/workspaceSubroutes.js';
import {EnglishAcademyView,ReferencesView,TelephoneConversationsView,SpeakingInspirationsView,VocabularyView,GrammarView} from '../../../config/domain-loaders/learning.js';
import {CommunicationAcademyView} from '../../../config/domain-loaders/academy.js';
export default function LearningRoutes({navigation,session,studio,preferences,library}){
  const {view:route,navigate}=navigation;
  const view=parentView(route),selection=selectionFor(route);
  const {status, setPracticeChoice, launchPracticeMedia} = session;

  return <>
      {['reading-academy','grammar-lessons'].includes(view)&&<EnglishAcademyView key={view} view={view} navigate={navigate}/>}
      {view==='references'&&<ReferencesView/>}
      {view==='telephonic-conversations'&&<TelephoneConversationsView key={status?.user?.id||'guest'} connected={status?.connected} navigate={navigate} onPracticeMedia={launchPracticeMedia}/>}
      {view==='inspirations'&&<SpeakingInspirationsView key={status?.user?.id||'guest'} userId={status?.user?.id||'guest'} connected={status?.connected} onPracticeMedia={launchPracticeMedia} navigate={navigate}/>}
      {['body-language','presentations','listening','conversation-practice'].includes(view)&&<CommunicationAcademyView key={view+':'+(status?.user?.id||'guest')} view={view} connected={status?.connected} onPractice={setPracticeChoice} onVideoPractice={exercise=>launchPracticeMedia(exercise,'video')} navigate={navigate}/>}
      {view === 'vocabulary' && (
        <VocabularyView routeSelection={selection} onRouteChange={navigate} key={status?.user?.id || 'guest'} connected={status?.connected} onPractice={setPracticeChoice} onOpenPlan={()=>navigate('daily-extras')} />
      )}
      {view === 'grammar' && <GrammarView routeSelection={selection} onRouteChange={navigate} key={status?.user?.id || 'guest'} connected={status?.connected} onPractice={setPracticeChoice} onOpenPlan={()=>navigate('daily-extras')}/>}
  </>;
}
