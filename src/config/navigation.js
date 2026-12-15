import {WORKSPACE_SUBROUTES,subrouteFor,parentView} from './workspaceSubroutes.js';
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
  LayoutDashboard,
  Sparkles,
  NotebookPen,
  Phone,
  Gamepad2,
  Trophy,
  Clock,
} from 'lucide-react';

export const NAV_ITEMS = [
  {id:'playground',label:'Playground',icon:Gamepad2,description:'Games quick play wordle conversation speaking listening reasoning grammar social challenges'},
  {id:'leaderboards',label:'Leaderboards',icon:Trophy,description:'Weekly all-time user rankings game points daily practice active time'},
  {id:'activity-insights',label:'Activity & Insights',icon:Clock,description:'Daily active learning duration game history heatmap time spent'},
  {id:'growth-journal',label:'The Growth Journal',icon:NotebookPen,description:'Private journal self-awareness confidence personality habits goals reflections assessments challenges personal development'},
  {id:'inspirations',label:'Speaking Inspirations',icon:Sparkles,description:'Personal speaking style, speaker inspirations, shadowing, masterclass and style progress'},
  {id:'overview',label:'Overview',icon:LayoutDashboard,description:'Today’s training, next steps and saved practice activity'},
  {id:'journey',label:'My Learning Journey',icon:Route,description:'Manage your personalized training plan and placement assessment'},
  {id:'body-language',label:'Body Language',icon:PersonStanding,description:'Posture, gestures, camera presence and visual review'},
  {id:'presentations',label:'Presentation Skills',icon:Presentation,description:'Presentations, storytelling, structure and audience questions'},
  {id:'reading-academy',label:'Reading & VARC Academy',icon:BookOpenCheck,description:'Reading comprehension CAT XAT MBA central idea inference author tone paragraph summary lectures'},
  {id:'grammar-lessons',label:'Grammar Academy',icon:GraduationCap,description:'Grammar lectures from basics parts of speech tenses clauses and advanced sentence structure'},
  {id:'listening',label:'Listening Academy',icon:Headphones,description:'Listening comprehension and reference speech'},
  {id:'live-coach',label:'Live AI Coach',icon:MessagesSquare,description:'Live voice conversation with an animated AI human coach and feedback'},
  {id:'conversation-practice',label:'Conversation Practice',icon:MessageCircle,description:'Active listening, interaction and responses'},
  {id:'vocal-delivery',label:'Vocal Delivery',icon:AudioLines,description:'Pauses, emphasis and vocal variety'},
  { id: 'daily-plan', label: 'Daily Practice', icon: CalendarCheck, description: 'Your personalized daily training session' },
  { id:'daily-extras',label:'Extra Practice',icon:BookOpen,description:'Optional daily goals and learning library' },
  { id: 'studio', label: 'Video Recorder', icon: Video, description: 'Video practice with optional speaking topic suggestions' },
  { id: 'voice', label: 'Voice Recorder', icon: Mic, description: 'Audio-only practice with optional speaking topic suggestions' },
  { id: 'coach', label: 'Communication Coach', icon: GraduationCap, description: 'Exercises and guidance' },
  {
    id: 'pronunciation',
    label: 'Pronunciation Studio',
    icon: AudioLines,
    description: 'Mouth movements and vocal projection',
  },
  {
    id: 'vocabulary',
    label: 'Vocabulary',
    icon: BookOpen,
    description: 'Personalized daily words and pronunciation',
  },
  {id:'telephonic-conversations',label:'Telephonic Conversations',icon:Phone,description:'Learn phone calls, greetings, callbacks, appointments, interviews, requests and natural replies'},
  { id: 'grammar', label: 'Grammar', icon: SpellCheck, description: 'Grammar practice and common speaking mistakes' },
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
  { id: 'references', label: 'References', icon: BookOpen, description: 'Learning sources, research and licenses' },
  { id: 'feedback', label: 'Feedback', icon: MessageSquare, description: 'Report issues and suggest improvements' },
  {
    id: 'settings',
    label: 'Settings',
    icon: Settings2,
    description: 'Learning and account preferences',
  },
];

export const isView = (name) => name === 'topics' || name === 'welcome' || name === 'admin' || NAV_ITEMS.some(({ id }) => id === name) || Boolean(subrouteFor(name));

const root=(id,children=[])=>({id,children});
const coachLinks=WORKSPACE_SUBROUTES.filter(item=>item.parent==='live-coach').map(item=>root(item.id));
export const SIDEBAR_GROUPS=[
 {label:'My training',items:[root('live-coach',coachLinks),root('daily-plan'),root('journey'),root('overview')]},
 {label:'Games & practice',items:[root('playground',[root('playground-conversation'),root('playground-speaking'),root('playground-words'),root('playground-reasoning'),root('playground-listening'),root('playground-social')]),root('leaderboards')]},
 {label:'CET preparation',items:[root('cet-arcade',[root('cet-grammar'),root('cet-sentence-correction'),root('cet-vocabulary'),root('cet-para-jumbles'),root('cet-fill-in-the-blanks')]),root('rc-master')]},
 {label:'Recording studio',items:[root('studio'),root('voice')]},
 {label:'Language skills',items:[root('vocabulary',[root('vocabulary-library'),root('word-combinations')]),root('grammar',[root('grammar-mistakes'),root('grammar-lessons')]),root('telephonic-conversations'),root('reading-academy'),root('listening')]},
 {label:'Voice & delivery',items:[root('pronunciation',[root('pronunciation-gym'),root('pronunciation-mirror')]),root('speech-training',[root('speech-pairs'),root('speech-twisters'),root('speech-shadowing'),root('speech-rhythm'),root('speech-free'),root('speech-monitor')]),root('vocal-delivery')]},
 {label:'Communication skills',items:[root('conversation-toolkit',[root('conversation-library'),root('conversation-alternatives'),root('conversation-quiz')]),root('questions'),root('conversation-practice'),root('body-language'),root('presentations')]},
 {label:'Personal development',items:[root('growth-journal'),root('coach'),root('inspirations')]},
 {label:'Your activity',items:[root('activity-insights'),root('insights'),root('recordings'),root('audio-recordings')]},
 {label:'Account',items:[root('settings'),root('references')]}
];
export const NAV_GROUPS=SIDEBAR_GROUPS.map(g=>({label:g.label,items:g.items.map(n=>n.id)}));
const phraseCategories=new Set(['conversation-starters','conversation-connectors','conversation-responses','conversation-natural','conversation-thinking','conversation-professional','conversation-storytelling','conversation-idioms','conversation-phrasal-verbs']);
export const sidebarRoute=id=>id==='topics'?'studio':phraseCategories.has(id)?'conversation-library':id==='feedback'?'settings':id==='daily-extras'?'daily-plan':id;
export const LEARNING_WORKSPACES=[{id:'settings',label:'Settings',tabs:[['settings','Preferences'],['feedback','Feedback']]}];
export const learningWorkspaceFor=route=>LEARNING_WORKSPACES.find(g=>g.tabs.some(([id])=>id===route));
export function navigationItem(id){
 const main=NAV_ITEMS.find(x=>x.id===id);if(main)return main;
 const sub=subrouteFor(id);if(!sub)return null;
 const parent=NAV_ITEMS.find(x=>x.id===parentView(id));
 return {...sub,description:sub.keywords,icon:id==='rc-master'?BookOpenCheck:id.startsWith('cet-')?GraduationCap:id==='conversation-toolkit'?MessagesSquare:id==='speech-training'?AudioLines:id==='word-combinations'?BookOpenCheck:id==='conversation-alternatives'?Repeat:parent.icon};
}
export function containsRoute(node,view){return node.id===sidebarRoute(view)||node.children.some(child=>containsRoute(child,view));}
export function filterSidebar(query){
 const terms=String(query||'').trim().toLowerCase().split(/\s+/).filter(Boolean);
 if(!terms.length)return SIDEBAR_GROUPS;
 function match(node,group,ancestor=''){
  const item=navigationItem(node.id),haystack=[group,ancestor,node.label,item.label,item.description,node.id==='conversation-library'?'sentence starters connecting phrases quick responses exactly natural expressions thinking time professional phrases storytelling idioms phrasal verbs':''].join(' ').toLowerCase();
  if(terms.every(term=>haystack.includes(term)))return node;
  const children=node.children.map(child=>match(child,group,ancestor+' '+(node.label||item.label))).filter(Boolean);
  return children.length?{...node,children}:null;
 }
 return SIDEBAR_GROUPS.map(group=>({...group,items:group.items.map(node=>match(node,group.label)).filter(Boolean)})).filter(group=>group.items.length);
}
