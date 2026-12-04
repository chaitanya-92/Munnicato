import {parentView} from './workspaceSubroutes.js';
import { lazy } from 'react';
const loaders = {
  ...(import.meta.env.VITE_MFE_GATEWAY==='1'?{}:{
    playground:()=>import('../views/PlaygroundView.jsx'),
    leaderboards:()=>import('../views/PlaygroundActivityView.jsx'),
    'activity-insights':()=>import('../views/PlaygroundActivityView.jsx'),
  }),
  'reading-academy':()=>import('../views/EnglishAcademyView.jsx'),
  'grammar-lessons':()=>import('../views/EnglishAcademyView.jsx'),
  'growth-journal':()=>import('../views/GrowthJournalView.jsx'),
  'telephonic-conversations':()=>import('../views/TelephoneConversationsView.jsx'),
  references:()=>import('../views/ReferencesView.jsx'),
  inspirations:()=>import('../views/SpeakingInspirationsView.jsx'),
  overview:()=>import('../views/OverviewView.jsx'),
  journey:()=>import('../views/LearningJourneyView.jsx'),
  'body-language':()=>import('../views/CommunicationAcademyView.jsx'),
  presentations:()=>import('../views/CommunicationAcademyView.jsx'),
  listening:()=>import('../views/CommunicationAcademyView.jsx'),
  'conversation-practice':()=>import('../views/CommunicationAcademyView.jsx'),
  'vocal-delivery':()=>import('../views/CommunicationAcademyView.jsx'),
  'daily-plan': () => import('../views/LearningJourneyView.jsx'),
  'daily-extras': () => import('../views/DailyPracticeView.jsx'),
  studio: () => import('../views/StudioView.jsx'),
  voice: () => import('../views/VoiceRecorderView.jsx'),
  insights: () => import('../views/InsightsView.jsx'),
  recordings: () => import('../views/RecordingsView.jsx'),
  vocabulary: () => import('../views/VocabularyView.jsx'),
  feedback: () => import('../views/FeedbackView.jsx'),
  grammar: () => import('../views/GrammarView.jsx'),
  settings: () => import('../views/SettingsView.jsx'),
  coach: () => import('../views/CoachView.jsx'),
  pronunciation: () => import('../views/PronunciationView.jsx'),
  questions: () => import('../views/QuestionsView.jsx'),
};
const promises = new Map();
const prefetchedAcademyRoutes=new Set(['body-language','presentations','listening','conversation-practice','vocal-delivery']);
export function loadWorkspaceRoute(id) {
  const requested = id === 'audio-recordings' ? 'recordings' : parentView(id);
  const route = prefetchedAcademyRoutes.has(requested) ? 'body-language' : requested;
  if (!loaders[route]) return Promise.resolve(null);
  if (!promises.has(route)) {
    const promise = loaders[route]().catch((error) => {
      promises.delete(route);
      throw error;
    });
    promises.set(route, promise);
  }
  return promises.get(route);
}
export function prefetchWorkspaceRoute(id) {
  if (
    typeof navigator !== 'undefined' &&
    (navigator.connection?.saveData || /(^|-)2g$/.test(navigator.connection?.effectiveType || ''))
  )
    return;
  void loadWorkspaceRoute(id).catch(() => {});
}
export const SpeakingInspirationsView=lazy(()=>loadWorkspaceRoute('inspirations'));
export const OverviewView=lazy(()=>loadWorkspaceRoute('overview'));
export const StudioView = lazy(() => loadWorkspaceRoute('studio'));
export const VoiceRecorderView = lazy(() => loadWorkspaceRoute('voice'));
export const InsightsView = lazy(() => loadWorkspaceRoute('insights'));
export const RecordingsView = lazy(() => loadWorkspaceRoute('recordings'));
export const VocabularyView = lazy(() => loadWorkspaceRoute('vocabulary'));
export const SettingsView = lazy(() => loadWorkspaceRoute('settings'));
export const CoachView = lazy(() => loadWorkspaceRoute('coach'));
export const PronunciationView = lazy(() => loadWorkspaceRoute('pronunciation'));
export const QuestionsView = lazy(() => loadWorkspaceRoute('questions'));

export const DailyPracticeView = lazy(() => loadWorkspaceRoute('daily-extras'));

export const GrammarView = lazy(() => loadWorkspaceRoute('grammar'));

export const FeedbackView = lazy(() => loadWorkspaceRoute('feedback'));

export const LearningJourneyView=lazy(()=>loadWorkspaceRoute('journey'));
export const CommunicationAcademyView=lazy(()=>loadWorkspaceRoute('body-language'));

export const TelephoneConversationsView=lazy(()=>loadWorkspaceRoute('telephonic-conversations'));
export const GrowthJournalView=lazy(()=>loadWorkspaceRoute('growth-journal'));
export const ReferencesView=lazy(()=>loadWorkspaceRoute('references'));

export const EnglishAcademyView=lazy(()=>loadWorkspaceRoute('reading-academy'));

export const PlaygroundView=lazy(()=>loadWorkspaceRoute('playground'));
export const PlaygroundActivityView=lazy(()=>loadWorkspaceRoute('activity-insights'));
