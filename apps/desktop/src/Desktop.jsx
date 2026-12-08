import appIcon from '../app-icon.svg';
import FavouritesProvider from './FavouritesProvider.jsx';
import SelectControl from '../../../src/components/ui/SelectControl.jsx';
import React,{useCallback,useEffect,useState,useRef,lazy,Suspense} from 'react';
import {BookOpen,CalendarCheck,GraduationCap,Mic,Video,Library as LibraryIcon,Phone,AudioLines,WifiOff,NotebookPen,Search,PanelLeftClose,PanelLeftOpen,ArrowRight,ShieldCheck,BookOpenCheck,CheckCircle2,Clock,ChevronRight,Headphones,PersonStanding,Presentation,MessageCircleQuestion,Sparkles,Mic2,Maximize2,Minimize2,Star} from 'lucide-react';
import {parentView,selectionFor} from '../../../src/config/workspaceSubroutes.js';
import Recovery from './Recovery.jsx';
import {useMaintenance} from './maintenance.ts';
import {usePracticeClock} from './practiceClock.js';
import {StudioMotionProvider} from '../../../src/components/motion/StudioMotionPolicy.jsx';
import {QuickGuideContext} from '../../../src/components/ui/PageHint.jsx';
const loadSettings=()=>import('./Settings.jsx');
const Settings=lazy(loadSettings);
const loadFavourites=()=>import('./Favourites.jsx');
const Favourites=lazy(loadFavourites);
const loadRevision=()=>import('./Revision.jsx');
const Revision=lazy(loadRevision);
const loadAnalytics=()=>import('./Analytics.jsx');
const Analytics=lazy(loadAnalytics);
const loadTraining=()=>import('./Training.jsx');
const Training=lazy(loadTraining);
const loadJourney=()=>import('./Journey.jsx');
const Journey=lazy(loadJourney);
import {localDay} from '../../../src/config/dailyPractice.js';
import {GROWTH_TECHNIQUES} from '../../../src/config/growthJournal.js';

import {readState,writeState} from './storage.js';
const loadRecorder=()=>import('./Recorder.jsx');
const Recorder=lazy(loadRecorder);
const loadLibrary=()=>import('./Library.jsx');
const Library=lazy(loadLibrary);
const loadVocabulary=()=>import('../../../src/views/VocabularyView.jsx');
const Vocabulary=lazy(loadVocabulary);
const loadGrammar=()=>import('../../../src/views/GrammarView.jsx');
const Grammar=lazy(loadGrammar);
const loadAcademy=()=>import('../../../src/views/EnglishAcademyView.jsx');
const Academy=lazy(loadAcademy);
const loadTelephone=()=>import('../../../src/views/TelephoneConversationsView.jsx');
const Telephone=lazy(loadTelephone);
const loadPronunciation=()=>import('../../../src/views/PronunciationView.jsx');
const Pronunciation=lazy(loadPronunciation);
const loadQuestions=()=>import('../../../src/views/QuestionsView.jsx');
const Questions=lazy(loadQuestions);
const loadCommunication=()=>import('../../../src/views/CommunicationAcademyView.jsx');
const Communication=lazy(loadCommunication);
const loadInspirations=()=>import('../../../src/views/SpeakingInspirationsView.jsx');
const Inspirations=lazy(loadInspirations);
const loadReferences=()=>import('../../../src/views/ReferencesView.jsx');
const References=lazy(loadReferences);
const groups=[
 ['Practice',[['daily','Daily practice',CalendarCheck],['journey','Learning journey',Clock],['favourites','Favourites',Star]]],
 ['Learn',[['vocabulary','Vocabulary & expressions',BookOpen],['grammar','Grammar practice',GraduationCap],['grammar-lessons','Grammar academy',GraduationCap],['reading-academy','Reading & comprehension',BookOpenCheck],['questions','Questions Academy',MessageCircleQuestion],['telephone','Telephonic conversations',Phone],['conversation-practice','Conversation practice',Phone],['listening','Listening academy',Headphones]]],
 ['Delivery',[['pronunciation','Pronunciation studio',AudioLines],['vocal-delivery','Vocal delivery',Mic2],['body-language','Body language',PersonStanding],['presentations','Presentation skills',Presentation],['inspirations','Speaking inspirations',Sparkles]]],
 ['Studio',[['studio','Video recorder',Video],['voice','Voice recorder',Mic],['library','Local recordings',LibraryIcon]]],
 ['Reflect',[['revision','Revision & skill lab',BookOpenCheck],['growth','Growth journal',NotebookPen],['analytics','Practice analytics',Clock],['references','References',BookOpen],['settings','Settings & data',ShieldCheck]]]
];
const routes=groups.flatMap(([,items])=>items);
const preloaders={favourites:loadFavourites,daily:loadTraining,journey:loadJourney,vocabulary:loadVocabulary,grammar:loadGrammar,'grammar-lessons':loadAcademy,'reading-academy':loadAcademy,questions:loadQuestions,telephone:loadTelephone,'conversation-practice':loadCommunication,listening:loadCommunication,pronunciation:loadPronunciation,'vocal-delivery':loadCommunication,'body-language':loadCommunication,presentations:loadCommunication,inspirations:loadInspirations,studio:loadRecorder,voice:loadRecorder,library:loadLibrary,revision:loadRevision,analytics:loadAnalytics,references:loadReferences,settings:loadSettings};
const warmed=new Set();
function warm(id){const load=preloaders[id];if(!load||warmed.has(load))return;warmed.add(load);load().catch(()=>warmed.delete(load));}
const descriptions={favourites:'Saved words, expressions, lessons and questions',daily:'Your daily communication routine',journey:'Your personalized 12-week plan',vocabulary:'Practical words, expressions and combinations',grammar:'Practise accuracy and correct common mistakes','grammar-lessons':'Learn grammar with structured lessons','reading-academy':'Develop comprehension and clear reasoning',questions:'Ask thoughtful questions and practise replies',telephone:'Practise natural telephone conversations','conversation-practice':'Listen, clarify and respond',listening:'Understand and recall spoken information',pronunciation:'Mouth movement, speech clarity and articulation','vocal-delivery':'Rhythm, pauses and emphasis','body-language':'Posture, gestures and camera presence',presentations:'Structure, rehearse and review a presentation',inspirations:'Learn techniques from selected speakers',studio:'Private five-minute video practice',voice:'Private voice practice',library:'Listen, watch and review your recordings',revision:'Mistakes, weekly revision, speaking, active listening and self-assessment',growth:'Build self-awareness and reflect on progress',references:'Learning sources and attributions'};
function Loading(){return <div className="offline-loading" role="status"><div className="offline-skeleton" aria-hidden="true"><span/><span/><div><i/><i/><i/></div></div><span>Preparing your practice…</span></div>;}
function Journal(){
 const [technique,setTechnique]=useState(GROWTH_TECHNIQUES[0].id),[draft,setDraft]=useState(''),[entries,setEntries]=useState([]),[error,setError]=useState(''),[saved,setSaved]=useState(false),[busy,setBusy]=useState(false),[ready,setReady]=useState(false);
 const item=GROWTH_TECHNIQUES.find(x=>x.id===technique);
 useEffect(()=>{readState('journal').then(v=>{setEntries(v||[]);setReady(true);}).catch(e=>setError(e.message));},[]);
 async function save(){if(!draft.trim()||busy||!ready)return;setBusy(true);setError('');const next=[{id:crypto.randomUUID(),technique:item.title,text:draft,createdAt:new Date().toISOString()},...entries];try{await writeState('journal',next);setEntries(next);setDraft('');setSaved(true);}catch(e){setError(e.message);}finally{setBusy(false);}}
 return <section className="offline-panel"><h2>Growth journal</h2><div className="muni-field"><span className="muni-field-label">Technique</span><SelectControl label="Technique" value={technique} onChange={v=>{setTechnique(v);setSaved(false);}} options={GROWTH_TECHNIQUES.map(x=>({value:x.id,label:x.title}))}/></div><p>{item.what}</p><p>{item.why}</p><label>Private reflection<textarea rows={5} value={draft} onChange={e=>{setDraft(e.target.value);setSaved(false);}}/></label><button className="btn btn-primary" onClick={save} disabled={!ready||busy||!draft.trim()}>Save reflection</button>{saved&&<p role="status">Saved locally.</p>}{error&&<p role="alert">{error}</p>}{entries.map(e=><article key={e.id}><h3>{e.technique}</h3><small>{new Date(e.createdAt).toLocaleString()}</small><p style={{whiteSpace:'pre-wrap'}}>{e.text}</p></article>)}</section>;
}
export default function Desktop(){return <FavouritesProvider><DesktopWorkspace/></FavouritesProvider>;}
function DesktopWorkspace(){
 const [route,setRoute]=useState('daily'),[prompt,setPrompt]=useState(''),[busy,setBusy]=useState(false),[collapsed,setCollapsed]=useState(()=>{try{return localStorage.getItem('desktop-sidebar-collapsed')==='true';}catch{return false;}}),[search,setSearch]=useState(''),[guideEnabled,setGuideEnabled]=useState(false),[palette,setPalette]=useState(false),[command,setCommand]=useState(''),[initialStep,setInitialStep]=useState(null),[focus,setFocus]=useState(false);
 const content=useRef(null);
 useEffect(()=>{try{localStorage.setItem('desktop-sidebar-collapsed',String(collapsed));}catch{}},[collapsed]);
 useEffect(()=>{content.current?.scrollTo(0,0);},[route]);
 const navigate=(next,task=null)=>{if(busy)return;setInitialStep(next==='daily'?task:null);const mapped=next==='daily-plan'?'daily':next==='audio-recordings'||next==='recordings'?'library':next;if(routes.some(x=>x[0]===parentView(mapped))){setPrompt('');setRoute(mapped);}};
 const practice=(exercise,kind='video')=>{if(busy)return;setPrompt(exercise?.prompt||exercise?.label||'');setRoute(kind==='audio'?'voice':'studio');};
 const afterSave=useCallback(()=>{setBusy(false);setRoute('library');},[]);
 useEffect(()=>{const storage=navigator.storage;if(typeof storage?.persist==='function')void storage.persist().catch(()=>{});},[]);
 const root=parentView(route),active=routes.find(([id])=>id===root);
 usePracticeClock(root);
 const maintenanceError=useMaintenance(busy);
 useEffect(()=>{function key(e){if(e.key==='Escape'){setPalette(false);setFocus(false);return;}if(!(e.metaKey||e.ctrlKey)||e.altKey||busy)return;if(e.key.toLowerCase()==='k'){e.preventDefault();setCommand('');setPalette(v=>!v);}else if(e.key===','){e.preventDefault();navigate('settings');}else if(/^[1-9]$/.test(e.key)&&!e.shiftKey){e.preventDefault();navigate(routes[Number(e.key)-1][0]);}}window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);},[busy,route]);const common={routeSelection:selectionFor(route),onRouteChange:navigate,onVideoPractice:exercise=>practice(exercise,'video'),onOpenLibrary:()=>navigate('questions'),connected:true,onPractice:practice,onOpenPlan:()=>navigate('daily'),navigate,onPracticeMedia:practice,userId:'offline-local'};
 return <div className={'offline-app'+(collapsed?' is-collapsed':'')+(focus?' is-focus':'')}>
 <aside className="offline-sidebar"><div className="offline-brand"><div className="offline-logo" style={{background:"transparent"}}><img src={appIcon} alt="" width={42} height={42}/></div>{!collapsed&&<div><strong>Munnicato</strong><small>Offline studio</small></div>}<button type="button" className="offline-icon-button offline-collapse" aria-label={collapsed?'Expand sidebar':'Collapse sidebar'} onClick={()=>setCollapsed(v=>!v)}>{collapsed?<PanelLeftOpen size={18}/>:<PanelLeftClose size={18}/>}</button></div>
 {!collapsed&&<label className="offline-search"><Search size={16}/><input aria-label="Search practice modules" placeholder="Search modules…" value={search} onChange={e=>setSearch(e.target.value)}/></label>}
 <nav aria-label="Offline modules">{groups.map(([group,items])=>{const matching=items.filter(([id,label])=>collapsed||[label,descriptions[id]].join(' ').toLowerCase().includes(search.toLowerCase()));return matching.length?<div className="offline-nav-group" key={group}>{!collapsed&&<p>{group}</p>}{matching.map(([id,label,Icon])=><button type="button" key={id} title={collapsed?label:undefined} aria-label={label} disabled={busy&&root!==id} aria-current={root===id?'page':undefined} onPointerEnter={()=>warm(id)} onFocus={()=>warm(id)} onClick={()=>navigate(id)}><Icon size={17}/>{!collapsed&&<span>{label}</span>}</button>)}</div>:null;})}{!collapsed&&search&&!routes.some(([id,label])=>[label,descriptions[id]].join(' ').toLowerCase().includes(search.toLowerCase()))&&<p className="offline-no-results">No matching modules.</p>}</nav>
 <div className="offline-sidebar-footer"><ShieldCheck size={18}/>{!collapsed&&<div><strong>Private by design</strong><small>Local data · No AI</small></div>}</div></aside>
 <main className="offline-main"><header className="offline-topbar"><div className="offline-breadcrumb"><span>Workspace</span><ChevronRight size={14}/><strong>{active?.[1]||'Practice'}</strong></div><div className="offline-topbar-actions"><button className="offline-icon-button" title={focus?'Exit focus mode':'Focus mode'} aria-label={focus?'Exit focus mode':'Focus mode'} aria-pressed={focus} onClick={()=>setFocus(v=>!v)}>{focus?<Minimize2 size={16}/>:<Maximize2 size={16}/>}</button><button className="offline-guide-button" disabled={busy} onClick={()=>{setCommand('');setPalette(true);}}><Search size={14}/> <span>⌘ K</span></button><button className="offline-guide-button" aria-pressed={guideEnabled} onClick={()=>setGuideEnabled(v=>!v)}>{guideEnabled?'Hide guides':'Quick guides'}</button><span className="offline-local"><WifiOff size={15}/> Offline</span></div></header>
 <div className="offline-content" ref={content}>{maintenanceError&&<div className="offline-inline-error" role="status">Maintenance: {maintenanceError}</div>}<div className="offline-page-frame" data-offline-route={root}><StudioMotionProvider intensity={0}><QuickGuideContext.Provider value={{enabled:guideEnabled,onSettings:null}}><Recovery key={root} onHome={()=>{setBusy(false);setRoute('daily');}}><Suspense fallback={<Loading/>}>
 {root==='daily'?<Training navigate={navigate} onPracticeMedia={practice} initialStep={initialStep}/>:root==='journey'?<Journey navigate={navigate} onPracticeMedia={practice}/>:root==='vocabulary'?<Vocabulary {...common} spokenPractice/>:root==='grammar'?<Grammar {...common}/>:['reading-academy','grammar-lessons'].includes(root)?<Academy key={root} view={root} navigate={navigate}/>:root==='questions'?<Questions {...common}/>:root==='telephone'?<Telephone {...common}/>:['conversation-practice','listening','vocal-delivery','body-language','presentations'].includes(root)?<Communication key={root} view={root} {...common}/>:root==='inspirations'?<Inspirations {...common}/>:root==='references'?<References/>:root==='pronunciation'?<Pronunciation {...common}/>:root==='favourites'?<Favourites onPracticeMedia={practice}/>:root==='revision'?<Revision onPracticeMedia={practice}/>:root==='analytics'?<Analytics/>:root==='settings'?<Settings/>:root==='growth'?<Journal/>:root==='library'?<Library/>:<Recorder key={route+':'+prompt} kind={route==='voice'?'audio':'video'} {...{prompt,onSaved:afterSave,onBusy:setBusy}}/>}
 </Suspense></Recovery></QuickGuideContext.Provider></StudioMotionProvider></div></div></main>{palette&&<div className="offline-command-backdrop" onClick={()=>setPalette(false)}><section className="offline-command" role="dialog" aria-modal="true" aria-label="Go to a module" onClick={e=>e.stopPropagation()}><label className="offline-search"><Search size={18}/><input autoFocus value={command} placeholder="Go to a module…" onChange={e=>setCommand(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){const first=routes.find(([id,label])=>[label,descriptions[id]].join(' ').toLowerCase().includes(command.toLowerCase()));if(first){navigate(first[0]);setPalette(false);}}}}/></label><div className="offline-command-results">{routes.filter(([id,label])=>[label,descriptions[id]].join(' ').toLowerCase().includes(command.toLowerCase())).map(([id,label,Icon])=><button className="training-step" key={id} onClick={()=>{navigate(id);setPalette(false);}}><Icon size={17}/>{label}</button>)}</div><button className="btn btn-ghost btn-sm" onClick={()=>setPalette(false)}>Close · Esc</button></section></div>}</div>;
}
