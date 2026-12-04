import {createViewRegistry} from './createViewRegistry.js';
const loadStudioView=()=>import('../../views/StudioView.jsx');
const loadVoiceRecorderView=()=>import('../../views/VoiceRecorderView.jsx');
const loadRecordingsView=()=>import('../../views/RecordingsView.jsx');
const loadPronunciationView=()=>import('../../views/PronunciationView.jsx');
const registry=createViewRegistry({
  'studio':loadStudioView,
  'voice':loadVoiceRecorderView,
  'recordings':loadRecordingsView,
  'audio-recordings':loadRecordingsView,
  'pronunciation':loadPronunciationView
});
export const load=registry.load;
export const StudioView=registry.component('studio');
export const VoiceRecorderView=registry.component('voice');
export const RecordingsView=registry.component('recordings');
export const PronunciationView=registry.component('pronunciation');
