import {createViewRegistry} from './createViewRegistry.js';
const loadCommunicationAcademyView=()=>import('../../views/CommunicationAcademyView.jsx');
const registry=createViewRegistry({
  'body-language':loadCommunicationAcademyView,
  'presentations':loadCommunicationAcademyView,
  'listening':loadCommunicationAcademyView,
  'conversation-practice':loadCommunicationAcademyView,
  'vocal-delivery':loadCommunicationAcademyView
});
export const load=registry.load;
export const CommunicationAcademyView=registry.component('body-language');
