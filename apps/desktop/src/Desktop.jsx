import React,{useCallback,useEffect,useState,useRef,lazy,Suspense} from 'react';
import {BookOpen,CalendarCheck,GraduationCap,Mic,Video,Library as LibraryIcon,Phone,AudioLines,WifiOff,NotebookPen,Search,PanelLeftClose,PanelLeftOpen,ArrowRight,ShieldCheck,BookOpenCheck,CheckCircle2,Clock,ChevronRight,Headphones,PersonStanding,Presentation,MessageCircleQuestion,Sparkles,Mic2} from 'lucide-react';
import {parentView,selectionFor} from '../../../src/config/workspaceSubroutes.js';
import Recovery from './Recovery.jsx';
import {StudioMotionProvider} from '../../../src/components/motion/StudioMotionPolicy.jsx';
import {QuickGuideContext} from '../../../src/components/ui/PageHint.jsx';
const Settings=lazy(()=>import('./Settings.jsx'));
const Analytics=lazy(()=>import('./Analytics.jsx'));
const Training=lazy(()=>import('./Training.jsx'));
const Journey=lazy(()=>import('./Journey.jsx'));
import {localDay} from '../../../src/config/dailyPractice.js';
import {GROWTH_TECHNIQUES} from '../../../src/config/growthJournal.js';

import {readState,writeState} from './storage.js';
const Recorder=lazy(()=>import('./Recorder.jsx'));
const Library=lazy(()=>import('./Library.jsx'));
const Vocabulary=lazy(()=>import('../../../src/views/VocabularyView.jsx'));
const Grammar=lazy(()=>import('../../../src/views/GrammarView.jsx'));
const Academy=lazy(()=>import('../../../src/views/EnglishAcademyView.jsx'));
const Telephone=lazy(()=>import('../../../src/views/TelephoneConversationsView.jsx'));
const Pronunciation=lazy(()=>import('../../../src/views/PronunciationView.jsx'));
const Questions=lazy(()=>import('../../../src/views/QuestionsView.jsx'));
const Communication=lazy(()=>import('../../../src/views/CommunicationAcademyView.jsx'));
const Inspirations=lazy(()=>import('../../../src/views/SpeakingInspirationsView.jsx'));
const References=lazy(()=>import('../../../src/views/ReferencesView.jsx'));
const groups=[
 ['Practice',[['daily','Daily practice',CalendarCheck],['journey','Learning journey',Clock]]],
 ['Learn',[['vocabulary','Vocabulary & expressions',BookOpen],['grammar','Grammar practice',GraduationCap],['grammar-lessons','Grammar academy',GraduationCap],['reading-academy','Reading & comprehension',BookOpenCheck],['questions','Questions Academy',MessageCircleQuestion],['telephone','Telephonic conversations',Phone],['conversation-practice','Conversation practice',Phone],['listening','Listening academy',Headphones]]],
 ['Delivery',[['pronunciation','Pronunciation studio',AudioLines],['vocal-delivery','Vocal delivery',Mic2],['body-language','Body language',PersonStanding],['presentations','Presentation skills',Presentation],['inspirations','Speaking inspirations',Sparkles]]],
 ['Studio',[['studio','Video recorder',Video],['voice','Voice recorder',Mic],['library','Local recordings',LibraryIcon]]],
 ['Reflect',[['growth','Growth journal',NotebookPen],['analytics','Practice analytics',Clock],['references','References',BookOpen],['settings','Settings & data',ShieldCheck]]]
];
const routes=groups.flatMap(([,items])=>items);
const descriptions={daily:'Your daily communication routine',journey:'Your personalized 12-week plan',vocabulary:'Practical words, expressions and combinations',grammar:'Practise accuracy and correct common mistakes','grammar-lessons':'Learn grammar with structured lessons','reading-academy':'Develop comprehension and clear reasoning',questions:'Ask thoughtful questions and practise replies',telephone:'Practise natural telephone conversations','conversation-practice':'Listen, clarify and respond',listening:'Understand and recall spoken information',pronunciation:'Mouth movement, speech clarity and articulation','vocal-delivery':'Rhythm, pauses and emphasis','body-language':'Posture, gestures and camera presence',presentations:'Structure, rehearse and review a presentation',inspirations:'Learn techniques from selected speakers',studio:'Private five-minute video practice',voice:'Private voice practice',library:'Listen, watch and review your recordings',growth:'Build self-awareness and reflect on progress',references:'Learning sources and attributions'};
function Loading(){return <div className="offline-loading" role="status"><span className="offline-spinner"/>Preparing your practice…</div>;}
function Daily({navigate}){
 const [data,setData]=useState(null),[error,setError]=useState(''),[revision,setRevision]=useState(0);
 useEffect(()=>{let live=true;setError('');import('./localApi.js').then(({request})=>request('/api/daily-practice/'+localDay())).then(v=>{if(live)setData(v);}).catch(e=>{if(live)setError(e.message);});return()=>{live=false;};},[revision]);
 const p=data?.progress,g=data?.goals;
 const cards=[['vocabulary','Vocabulary',BookOpen,p?Math.min(p.words.length,g.words)+' / '+g.words+' words':'10 daily words',p?Math.min(1,p.words.length/g.words):0],['conversation-toolkit','Expressions',MessageCircleQuestion,p?Math.min(p.phrases.length,g.phrases)+' / '+g.phrases+' expressions':'Everyday expressions',p?Math.min(1,p.phrases.length/g.phrases):0],['grammar','Grammar',GraduationCap,p?Math.min(Object.keys(p.grammarAnswers).length,g.grammar)+' / '+g.grammar+' exercises':'Correct common mistakes',p?Math.min(1,Object.keys(p.grammarAnswers).length/g.grammar):0],['questions','Questions Academy',MessageCircleQuestion,'Ask and respond naturally',null],['reading-academy','Reading comprehension',BookOpenCheck,'Read and explain a passage',null],['pronunciation','Pronunciation',AudioLines,'Mouth movement & clarity',null],['listening','Listening',Headphones,'Listen, understand, recall',null],['studio','Speaking',Video,'Record a five-minute session',null]];
 return <section className="offline-dashboard"><div className="offline-page-intro"><div><span className="offline-eyebrow">YOUR DAILY WORKSPACE</span><h1>Today's practice</h1><p>Learn first, record last. Build a little more confidence each day.</p></div><span className="offline-date">{new Date().toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'long'})}</span></div>
 <div className="offline-hero"><div><span className="offline-eyebrow">CONSISTENCY OVER PERFECTION</span><h2>Make today count.</h2><p>Follow your learning journey or open any practice module at your own pace.</p><button className="btn offline-hero-button" onClick={()=>navigate('journey')}>Open my learning journey <ArrowRight size={16}/></button></div><div className="offline-hero-art" aria-hidden="true"><span/><span/><span/><span/><span/><span/><span/></div></div>
 <div className="offline-section-title"><h2>Daily routine</h2><span>Learn · practise · reflect</span></div>{error&&<div className="offline-inline-error" role="alert">Progress unavailable. {error} <button className="btn btn-outline btn-sm" onClick={()=>setRevision(n=>n+1)}>Retry</button></div>}
 <div className="offline-grid">{cards.map(([route,label,Icon,description,fraction],i)=><button key={route} className="offline-task" onClick={()=>navigate(route)}><div className="offline-task-icon"><Icon size={21}/></div><div className="offline-task-body"><small>STEP {String(i+1).padStart(2,'0')}</small><strong>{label}</strong><span>{description}</span>{fraction!==null&&<progress className="offline-task-progress" value={fraction} max={1}/>}</div><ChevronRight size={18} className="offline-chevron"/></button>)}</div>
 <div className="offline-privacy-note"><ShieldCheck size={17}/> Your practice stays on this device. AI and online services are not part of this edition.</div></section>;
}
function Journal(){
 const [technique,setTechnique]=useState(GROWTH_TECHNIQUES[0].id),[draft,setDraft]=useState(''),[entries,setEntries]=useState([]),[error,setError]=useState(''),[saved,setSaved]=useState(false),[busy,setBusy]=useState(false),[ready,setReady]=useState(false);
 const item=GROWTH_TECHNIQUES.find(x=>x.id===technique);
 useEffect(()=>{readState('journal').then(v=>{setEntries(v||[]);setReady(true);}).catch(e=>setError(e.message));},[]);
 async function save(){if(!draft.trim()||busy||!ready)return;setBusy(true);setError('');const next=[{id:crypto.randomUUID(),technique:item.title,text:draft,createdAt:new Date().toISOString()},...entries];try{await writeState('journal',next);setEntries(next);setDraft('');setSaved(true);}catch(e){setError(e.message);}finally{setBusy(false);}}
 return <section className="offline-panel"><h2>Growth journal</h2><label>Technique<select value={technique} onChange={e=>{setTechnique(e.target.value);setSaved(false);}}>{GROWTH_TECHNIQUES.map(x=><option key={x.id} value={x.id}>{x.title}</option>)}</select></label><p>{item.what}</p><p>{item.why}</p><label>Private reflection<textarea rows={5} value={draft} onChange={e=>{setDraft(e.target.value);setSaved(false);}}/></label><button className="btn btn-primary" onClick={save} disabled={!ready||busy||!draft.trim()}>Save reflection</button>{saved&&<p role="status">Saved locally.</p>}{error&&<p role="alert">{error}</p>}{entries.map(e=><article key={e.id}><h3>{e.technique}</h3><small>{new Date(e.createdAt).toLocaleString()}</small><p style={{whiteSpace:'pre-wrap'}}>{e.text}</p></article>)}</section>;
}
export default function Desktop(){
 const [route,setRoute]=useState('daily'),[prompt,setPrompt]=useState(''),[busy,setBusy]=useState(false),[collapsed,setCollapsed]=useState(false),[search,setSearch]=useState(''),[guideEnabled,setGuideEnabled]=useState(false);
 const content=useRef(null);
 useEffect(()=>{content.current?.scrollTo(0,0);},[route]);
 const navigate=next=>{if(busy)return;const mapped=next==='daily-plan'?'daily':next==='audio-recordings'||next==='recordings'?'library':next;if(routes.some(x=>x[0]===parentView(mapped))){setPrompt('');setRoute(mapped);}};
 const practice=(exercise,kind='video')=>{if(busy)return;setPrompt(exercise?.prompt||exercise?.label||'');setRoute(kind==='audio'?'voice':'studio');};
 const afterSave=useCallback(()=>{setBusy(false);setRoute('library');},[]);
 useEffect(()=>{const storage=navigator.storage;if(typeof storage?.persist==='function')void storage.persist().catch(()=>{});},[]);
 const root=parentView(route),active=routes.find(([id])=>id===root);const common={routeSelection:selectionFor(route),onRouteChange:navigate,onVideoPractice:exercise=>practice(exercise,'video'),onOpenLibrary:()=>navigate('questions'),connected:true,onPractice:practice,onOpenPlan:()=>navigate('daily'),navigate,onPracticeMedia:practice,userId:'offline-local'};
 return <div className={'offline-app'+(collapsed?' is-collapsed':'')}>
 <aside className="offline-sidebar"><div className="offline-brand"><div className="offline-logo"><Mic2 size={22}/></div>{!collapsed&&<div><strong>Munnicato</strong><small>Offline studio</small></div>}<button type="button" className="offline-icon-button offline-collapse" aria-label={collapsed?'Expand sidebar':'Collapse sidebar'} onClick={()=>setCollapsed(v=>!v)}>{collapsed?<PanelLeftOpen size={18}/>:<PanelLeftClose size={18}/>}</button></div>
 {!collapsed&&<label className="offline-search"><Search size={16}/><input aria-label="Search practice modules" placeholder="Search modules…" value={search} onChange={e=>setSearch(e.target.value)}/></label>}
 <nav aria-label="Offline modules">{groups.map(([group,items])=>{const matching=items.filter(([id,label])=>collapsed||[label,descriptions[id]].join(' ').toLowerCase().includes(search.toLowerCase()));return matching.length?<div className="offline-nav-group" key={group}>{!collapsed&&<p>{group}</p>}{matching.map(([id,label,Icon])=><button type="button" key={id} title={collapsed?label:undefined} aria-label={label} disabled={busy&&root!==id} aria-current={root===id?'page':undefined} onClick={()=>navigate(id)}><Icon size={17}/>{!collapsed&&<span>{label}</span>}</button>)}</div>:null;})}{!collapsed&&search&&!routes.some(([id,label])=>[label,descriptions[id]].join(' ').toLowerCase().includes(search.toLowerCase()))&&<p className="offline-no-results">No matching modules.</p>}</nav>
 <div className="offline-sidebar-footer"><ShieldCheck size={18}/>{!collapsed&&<div><strong>Private by design</strong><small>Local data · No AI</small></div>}</div></aside>
 <main className="offline-main"><header className="offline-topbar"><div className="offline-breadcrumb"><span>Workspace</span><ChevronRight size={14}/><strong>{active?.[1]||'Practice'}</strong></div><div className="offline-topbar-actions"><button className="offline-guide-button" aria-pressed={guideEnabled} onClick={()=>setGuideEnabled(v=>!v)}>{guideEnabled?'Hide guides':'Quick guides'}</button><span className="offline-local"><WifiOff size={15}/> Offline</span></div></header>
 <div className="offline-content" ref={content}><div className="offline-page-frame" data-offline-route={root}><StudioMotionProvider intensity={0}><QuickGuideContext.Provider value={{enabled:guideEnabled,onSettings:null}}><Recovery key={root} onHome={()=>{setBusy(false);setRoute('daily');}}><Suspense fallback={<Loading/>}>
 {root==='daily'?<Training navigate={navigate} onPracticeMedia={practice}/>:root==='journey'?<Journey navigate={navigate} onPracticeMedia={practice}/>:root==='vocabulary'?<Vocabulary {...common}/>:root==='grammar'?<Grammar {...common}/>:['reading-academy','grammar-lessons'].includes(root)?<Academy key={root} view={root} navigate={navigate}/>:root==='questions'?<Questions {...common}/>:root==='telephone'?<Telephone {...common}/>:['conversation-practice','listening','vocal-delivery','body-language','presentations'].includes(root)?<Communication key={root} view={root} {...common}/>:root==='inspirations'?<Inspirations {...common}/>:root==='references'?<References/>:root==='pronunciation'?<Pronunciation {...common}/>:root==='analytics'?<Analytics/>:root==='settings'?<Settings/>:root==='growth'?<Journal/>:root==='library'?<Library/>:<Recorder key={route} kind={route==='voice'?'audio':'video'} {...{prompt,onSaved:afterSave,onBusy:setBusy}}/>}
 </Suspense></Recovery></QuickGuideContext.Provider></StudioMotionProvider></div></div></main></div>;
}
