import {createViewRegistry} from './createViewRegistry.js';
const loadEnglishAcademyView=()=>import('../../views/EnglishAcademyView.jsx');
const loadReferencesView=()=>import('../../views/ReferencesView.jsx');
const loadTelephoneConversationsView=()=>import('../../views/TelephoneConversationsView.jsx');
const loadSpeakingInspirationsView=()=>import('../../views/SpeakingInspirationsView.jsx');
const loadVocabularyView=()=>import('../../views/VocabularyView.jsx');
const loadGrammarView=()=>import('../../views/GrammarView.jsx');
const registry=createViewRegistry({
  'reading-academy':loadEnglishAcademyView,
  'grammar-lessons':loadEnglishAcademyView,
  'references':loadReferencesView,
  'telephonic-conversations':loadTelephoneConversationsView,
  'inspirations':loadSpeakingInspirationsView,
  'vocabulary':loadVocabularyView,
  'grammar':loadGrammarView
});
export const load=registry.load;
export const EnglishAcademyView=registry.component('reading-academy');
export const ReferencesView=registry.component('references');
export const TelephoneConversationsView=registry.component('telephonic-conversations');
export const SpeakingInspirationsView=registry.component('inspirations');
export const VocabularyView=registry.component('vocabulary');
export const GrammarView=registry.component('grammar');
