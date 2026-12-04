import {parentView} from './workspaceSubroutes.js';
import {domainForRoute} from './domainOwnership.js';
import {load as coreLoad} from './domain-loaders/core.js';
import {load as learningLoad} from './domain-loaders/learning.js';
import {load as studioLoad} from './domain-loaders/studio.js';
import {load as assessmentsLoad} from './domain-loaders/assessments.js';
import {load as gamesLoad} from './domain-loaders/games.js';
import {load as academyLoad} from './domain-loaders/academy.js';
export {OverviewView,GrowthJournalView,InsightsView,SettingsView,FeedbackView} from './domain-loaders/core.js';
export {EnglishAcademyView,ReferencesView,TelephoneConversationsView,SpeakingInspirationsView,VocabularyView,GrammarView} from './domain-loaders/learning.js';
export {StudioView,VoiceRecorderView,RecordingsView,PronunciationView} from './domain-loaders/studio.js';
export {LearningJourneyView,DailyPracticeView,CoachView,QuestionsView} from './domain-loaders/assessments.js';
export {PlaygroundView,PlaygroundActivityView} from './domain-loaders/games.js';
export {CommunicationAcademyView} from './domain-loaders/academy.js';
const loaders={core:coreLoad,learning:learningLoad,studio:studioLoad,assessments:assessmentsLoad,games:gamesLoad};
const academyRoutes=new Set(['body-language','presentations','listening','conversation-practice','vocal-delivery']);
export function loadWorkspaceRoute(id){
 const route=parentView(id);
 if(academyRoutes.has(route))return academyLoad(route);
 return loaders[domainForRoute(route)]?.(route)??Promise.resolve(null);
}
export function prefetchWorkspaceRoute(id){
 if(typeof navigator!=='undefined'&&(navigator.connection?.saveData||/(^|-)2g$/.test(navigator.connection?.effectiveType||'')))return;
 void loadWorkspaceRoute(id).catch(()=>{});
}
