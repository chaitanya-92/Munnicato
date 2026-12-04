import {createViewRegistry} from './createViewRegistry.js';
const loadLearningJourneyView=()=>import('../../views/LearningJourneyView.jsx');
const loadDailyPracticeView=()=>import('../../views/DailyPracticeView.jsx');
const loadCoachView=()=>import('../../views/CoachView.jsx');
const loadQuestionsView=()=>import('../../views/QuestionsView.jsx');
const registry=createViewRegistry({
  'journey':loadLearningJourneyView,
  'daily-plan':loadLearningJourneyView,
  'daily-extras':loadDailyPracticeView,
  'coach':loadCoachView,
  'questions':loadQuestionsView
});
export const load=registry.load;
export const LearningJourneyView=registry.component('journey');
export const DailyPracticeView=registry.component('daily-extras');
export const CoachView=registry.component('coach');
export const QuestionsView=registry.component('questions');
