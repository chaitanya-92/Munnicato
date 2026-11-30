import {subrouteFor,parentView} from './workspaceSubroutes.js';
import {
  Video,
  Mic,
  TrendingUp,
  Library,
  ListMusic,
  GraduationCap,
  BookOpen,
  MessageCircleQuestion,
  Lightbulb,
  Settings2,
  AudioLines,
  CalendarCheck,
  SpellCheck,
  MessageSquare,
  MessagesSquare,
  Repeat,
  BookOpenCheck,
  Presentation,
  PersonStanding,
  Headphones,
  Route,
  MessageCircle,
} from 'lucide-react';

export const NAV_ITEMS = [
  {id:'journey',label:'My Learning Journey',icon:Route,description:'Personalized program, daily training and placement assessment'},
  {id:'body-language',label:'Body Language',icon:PersonStanding,description:'Posture, gestures, camera presence and visual review'},
  {id:'presentations',label:'Presentation Skills',icon:Presentation,description:'Presentations, storytelling, structure and audience questions'},
  {id:'listening',label:'Listening Academy',icon:Headphones,description:'Listening comprehension and reference speech'},
  {id:'conversation-practice',label:'Conversation Practice',icon:MessageCircle,description:'Active listening, interaction and responses'},
  {id:'vocal-delivery',label:'Vocal Delivery',icon:AudioLines,description:'Pauses, emphasis and vocal variety'},
  { id: 'daily-plan', label: 'Daily Practice', icon: CalendarCheck, description: 'Daily goals and learning library' },
  { id: 'studio', label: 'Studio', icon: Video, description: 'Video practice' },
  { id: 'voice', label: 'Voice Recorder', icon: Mic, description: 'Audio-only practice' },
  { id: 'coach', label: 'Coach', icon: GraduationCap, description: 'Exercises and guidance' },
  {
    id: 'pronunciation',
    label: 'Pronunciation Studio',
    icon: AudioLines,
    description: 'Mouth movements and vocal projection',
  },
  { id: 'topics', label: 'Speaking Topics', icon: Lightbulb, description: 'Random 5-minute talks' },
  {
    id: 'vocabulary',
    label: 'Daily Vocabulary',
    icon: BookOpen,
    description: 'Personalized daily words and pronunciation',
  },
  { id: 'grammar', label: 'Daily Grammar', icon: SpellCheck, description: 'Grammar practice and common speaking mistakes' },
  {
    id: 'questions',
    label: 'Better Questions',
    icon: MessageCircleQuestion,
    description: 'One question skill daily',
  },
  { id: 'insights', label: 'Insights', icon: TrendingUp, description: 'Your progress' },
  {
    id: 'recordings',
    label: 'Video Recordings',
    icon: Library,
    description: 'Saved video practice',
  },
  {
    id: 'audio-recordings',
    label: 'Audio Recordings',
    icon: ListMusic,
    description: 'Saved voice practice',
  },
  { id: 'feedback', label: 'Feedback', icon: MessageSquare, description: 'Report issues and suggest improvements' },
  {
    id: 'settings',
    label: 'Settings',
    icon: Settings2,
    description: 'Learning and account preferences',
  },
];

export const isView = (name) => name === 'welcome' || name === 'admin' || NAV_ITEMS.some(({ id }) => id === name) || Boolean(subrouteFor(name));

export const NAV_GROUPS = [
  { label: 'Practice', items: ['journey', 'daily-plan', 'studio', 'voice', 'coach', 'pronunciation', 'topics'] },
  { label: 'Learn', items: ['vocabulary', 'grammar', 'questions','listening','body-language','presentations','conversation-practice','vocal-delivery'] },
  { label: 'Your activity', items: ['insights', 'recordings', 'audio-recordings'] },
  { label: 'Account', items: ['feedback', 'settings'] },
];

// Keep NAV_ITEMS and NAV_GROUPS stable for the existing dock and consumers.
// A separate hierarchy describes expandable desktop/mobile navigation.
const root=(id,children=[],label)=>({id,children,...(label?{label}:{})});
export const LEARNING_WORKSPACES=[
 {id:'journey',label:'Learning Dashboard',tabs:[['journey','My learning journey'],['daily-plan','Daily training']]},
 {id:'coach',label:'Guided Practice',tabs:[['coach','Coaching exercises'],['topics','Speaking topics']]},
 {id:'pronunciation',label:'Voice & Speech',tabs:[['pronunciation','Pronunciation'],['speech-training','Speech training'],['vocal-delivery','Vocal delivery']]},
 {id:'questions',label:'Conversation Academy',tabs:[['questions','Better questions'],['conversation-practice','Conversation practice']]},
 {id:'body-language',label:'Communication & Presence',tabs:[['body-language','Body language'],['presentations','Presentation skills']]},
 {id:'settings',label:'Settings',tabs:[['settings','Preferences'],['feedback','Feedback']]}
];
export function learningWorkspaceFor(route){
 return LEARNING_WORKSPACES.find(g=>g.tabs.some(([id])=>id===route||id===parentView(route)||(id==='speech-training'&&route.startsWith('speech-'))));
}
export const SIDEBAR_GROUPS=[
 {label:'My learning',items:[root('journey',[root('daily-plan')],'Learning Dashboard')]},
 {label:'Recording & practice',items:[root('studio'),root('voice'),root('coach',[root('topics')],'Guided Practice')]},
 {label:'Learning academy',items:[
  root('vocabulary',[root('vocabulary-library'),root('word-combinations'),root('conversation-toolkit'),root('conversation-library'),root('conversation-starters'),root('conversation-connectors'),root('conversation-responses'),root('conversation-natural'),root('conversation-thinking'),root('conversation-professional'),root('conversation-storytelling'),root('conversation-idioms'),root('conversation-phrasal-verbs'),root('conversation-quiz'),root('conversation-alternatives')],'Vocabulary & Expressions'),
  root('grammar',[root('grammar-mistakes')]),
  root('pronunciation',[root('pronunciation-gym'),root('pronunciation-mirror'),root('speech-training'),root('speech-pairs'),root('speech-twisters'),root('speech-shadowing'),root('speech-rhythm'),root('speech-free'),root('speech-monitor'),root('vocal-delivery')],'Voice & Speech'),
  root('questions',[root('conversation-practice')],'Conversation Academy'),
  root('listening'),
  root('body-language',[root('presentations')],'Communication & Presence')]},
 {label:'Your activity',items:[root('insights'),root('recordings'),root('audio-recordings')]},
 {label:'Account',items:[root('settings',[root('feedback')])]}
];
export function navigationItem(id){
 const main=NAV_ITEMS.find(x=>x.id===id);if(main)return main;
 const sub=subrouteFor(id);if(!sub)return null;
 const parent=NAV_ITEMS.find(x=>x.id===parentView(id));
 return {...sub,description:sub.keywords,icon:id==='conversation-toolkit'?MessagesSquare:id==='speech-training'?AudioLines:id==='word-combinations'?BookOpenCheck:id==='conversation-alternatives'?Repeat:parent.icon};
}
export function containsRoute(node,view){return node.id===view||node.children.some(child=>containsRoute(child,view));}
export function filterSidebar(query){
 const terms=String(query||'').trim().toLowerCase().split(/\s+/).filter(Boolean);
 if(!terms.length)return SIDEBAR_GROUPS;
 function match(node,group,ancestor=''){
  const item=navigationItem(node.id),haystack=[group,ancestor,node.label,item.label,item.description].join(' ').toLowerCase();
  if(terms.every(term=>haystack.includes(term)))return node;
  const children=node.children.map(child=>match(child,group,ancestor+' '+(node.label||item.label))).filter(Boolean);
  return children.length?{...node,children}:null;
 }
 return SIDEBAR_GROUPS.map(group=>({...group,items:group.items.map(node=>match(node,group.label)).filter(Boolean)})).filter(group=>group.items.length);
}
