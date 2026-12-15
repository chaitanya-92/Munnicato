import {createViewRegistry} from './createViewRegistry.js';
const loadOverviewView=()=>import('../../views/OverviewView.jsx');
const loadGrowthJournalView=()=>import('../../views/GrowthJournalView.jsx');
const loadInsightsView=()=>import('../../views/InsightsView.jsx');
const loadSettingsView=()=>import('../../views/SettingsView.jsx');
const loadFeedbackView=()=>import('../../views/FeedbackView.jsx');
const loadLiveCoach=()=>import('../../features/live-coach/LiveCoach.jsx');
const registry=createViewRegistry({
  'live-coach':loadLiveCoach,
  'overview':loadOverviewView,
  'growth-journal':loadGrowthJournalView,
  'insights':loadInsightsView,
  'settings':loadSettingsView,
  'feedback':loadFeedbackView
});
export const load=registry.load;
export const OverviewView=registry.component('overview');
export const GrowthJournalView=registry.component('growth-journal');
export const InsightsView=registry.component('insights');
export const SettingsView=registry.component('settings');
export const FeedbackView=registry.component('feedback');

export const LiveCoachView=registry.component('live-coach');
