import {createViewRegistry} from './createViewRegistry.js';
const loadOverviewView=()=>import('../../views/OverviewView.jsx');
const loadGrowthJournalView=()=>import('../../views/GrowthJournalView.jsx');
const loadInsightsView=()=>import('../../views/InsightsView.jsx');
const loadSettingsView=()=>import('../../views/SettingsView.jsx');
const loadFeedbackView=()=>import('../../views/FeedbackView.jsx');
const registry=createViewRegistry({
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
