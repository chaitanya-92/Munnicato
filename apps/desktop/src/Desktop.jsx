import React,{useCallback,useEffect,useState,lazy,Suspense} from 'react';
import {BookOpen,CalendarCheck,GraduationCap,Mic,Video,Library as LibraryIcon,Phone,AudioLines,WifiOff,NotebookPen} from 'lucide-react';
import {parentView,selectionFor} from '../../../src/config/workspaceSubroutes.js';
import Journey from './Journey.jsx';
import {localDay} from '../../../src/config/dailyPractice.js';
import {GROWTH_TECHNIQUES} from '../../../src/config/growthJournal.js';
import {request} from './localApi.js';
import {readState,writeState} from './storage.js';
import Recorder from './Recorder.jsx';
import Library from './Library.jsx';
const Vocabulary=lazy(()=>import('../../../src/views/VocabularyView.jsx'));
const Grammar=lazy(()=>import('../../../src/views/GrammarView.jsx'));
const Academy=lazy(()=>import('../../../src/views/EnglishAcademyView.jsx'));
const Telephone=lazy(()=>import('../../../src/views/TelephoneConversationsView.jsx'));
const Pronunciation=lazy(()=>import('../../../src/views/PronunciationView.jsx'));
const Questions=lazy(()=>import('../../../src/views/QuestionsView.jsx'));
const Communication=lazy(()=>import('../../../src/views/CommunicationAcademyView.jsx'));
const Inspirations=lazy(()=>import('../../../src/views/SpeakingInspirationsView.jsx'));
const References=lazy(()=>import('../../../src/views/ReferencesView.jsx'));
const routes=[['daily','Daily practice',CalendarCheck],['journey','12-week learning journey',CalendarCheck],['vocabulary','Vocabulary & expressions',BookOpen],['grammar','Grammar practice',GraduationCap],['grammar-lessons','Grammar academy',GraduationCap],['reading-academy','Reading & VARC',BookOpen],['questions','Questions Academy',BookOpen],['telephone','Telephonic conversations',Phone],['conversation-practice','Conversation practice',Phone],['listening','Listening academy',AudioLines],['vocal-delivery','Vocal delivery',AudioLines],['body-language','Body language',Video],['presentations','Presentation skills',Video],['inspirations','Speaking inspirations',BookOpen],['pronunciation','Pronunciation studio',AudioLines],['growth','Growth journal',NotebookPen],['studio','Video recorder',Video],['voice','Voice recorder',Mic],['library','Local recordings',LibraryIcon],['references','References',BookOpen]];
function Daily({navigate}){
 const [data,setData]=useState(null),[error,setError]=useState('');
 useEffect(()=>{request('/api/daily-practice/'+localDay()).then(setData).catch(e=>setError(e.message));},[]);
 const p=data?.progress;const g=data?.goals;
 return <section><h2>Today's practice</h2><p>Learn first, record last. Your progress is saved only on this device.</p>{error&&<p role="alert">{error}</p>}<div className="offline-grid">{[['vocabulary','Vocabulary',p&&p.words.length+' / '+g.words],['questions','Questions Academy','Ask and answer naturally'],['grammar','Grammar',p&&Object.keys(p.grammarAnswers).length+' / '+g.grammar],['reading-academy','Reading','Read a passage aloud'],['telephone','Conversation','Practise a realistic call'],['pronunciation','Pronunciation','Train mouth movement'],['studio','Speaking','Record for 5 minutes']].map(([route,label,description])=><button key={route} className="offline-panel offline-task" onClick={()=>navigate(route)}><strong>{label}</strong><span>{description||'Open practice'}</span></button>)}</div></section>;
}
function Journal(){
 const [technique,setTechnique]=useState(GROWTH_TECHNIQUES[0].id),[draft,setDraft]=useState(''),[entries,setEntries]=useState([]),[error,setError]=useState(''),[saved,setSaved]=useState(false),[busy,setBusy]=useState(false),[ready,setReady]=useState(false);
 const item=GROWTH_TECHNIQUES.find(x=>x.id===technique);
 useEffect(()=>{readState('journal').then(v=>{setEntries(v||[]);setReady(true);}).catch(e=>setError(e.message));},[]);
 async function save(){if(!draft.trim()||busy||!ready)return;setBusy(true);setError('');const next=[{id:crypto.randomUUID(),technique:item.title,text:draft,createdAt:new Date().toISOString()},...entries];try{await writeState('journal',next);setEntries(next);setDraft('');setSaved(true);}catch(e){setError(e.message);}finally{setBusy(false);}}
 return <section className="offline-panel"><h2>Growth journal</h2><label>Technique<select value={technique} onChange={e=>{setTechnique(e.target.value);setSaved(false);}}>{GROWTH_TECHNIQUES.map(x=><option key={x.id} value={x.id}>{x.title}</option>)}</select></label><p>{item.what}</p><p>{item.why}</p><label>Private reflection<textarea rows={5} value={draft} onChange={e=>{setDraft(e.target.value);setSaved(false);}}/></label><button className="btn btn-primary" onClick={save} disabled={!ready||busy||!draft.trim()}>Save reflection</button>{saved&&<p role="status">Saved locally.</p>}{error&&<p role="alert">{error}</p>}{entries.map(e=><article key={e.id}><h3>{e.technique}</h3><small>{new Date(e.createdAt).toLocaleString()}</small><p style={{whiteSpace:'pre-wrap'}}>{e.text}</p></article>)}</section>;
}
export default function Desktop(){
 const [route,setRoute]=useState('daily'),[prompt,setPrompt]=useState(''),[busy,setBusy]=useState(false);
 const navigate=next=>{if(busy)return;const mapped=next==='daily-plan'?'daily':next==='audio-recordings'||next==='recordings'?'library':next;if(routes.some(x=>x[0]===parentView(mapped))){setPrompt('');setRoute(mapped);}};
 const practice=(exercise,kind='video')=>{if(busy)return;setPrompt(exercise?.prompt||exercise?.label||'');setRoute(kind==='audio'?'voice':'studio');};
 const afterSave=useCallback(()=>{setBusy(false);setRoute('library');},[]);
 useEffect(()=>{void navigator.storage?.persist?.().catch(()=>{});},[]);
 const root=parentView(route);const common={routeSelection:selectionFor(route),onRouteChange:navigate,onVideoPractice:exercise=>practice(exercise,'video'),onOpenLibrary:()=>navigate('questions'),connected:true,onPractice:practice,onOpenPlan:()=>navigate('daily'),navigate,onPracticeMedia:practice,userId:'offline-local'};
 return <div className="offline-app"><aside className="offline-sidebar"><h1>Munnicato</h1><p><WifiOff size={15}/> Offline workspace</p><nav aria-label="Offline modules">{routes.map(([id,label,Icon])=><button key={id} disabled={busy&&route!==id} aria-current={root===id?'page':undefined} onClick={()=>{if(!busy)navigate(id);}}><Icon size={18}/>{label}</button>)}</nav><small>No account · No cloud · No AI</small></aside><main className="offline-main"><header><span>Private learning studio</span><span><WifiOff size={14}/> Local only</span></header><div className="offline-content"><Suspense fallback={<p>Preparing lesson…</p>}>
 {root==='daily'?<Daily navigate={navigate}/>:root==='journey'?<Journey navigate={navigate} onPracticeMedia={practice}/>:root==='vocabulary'?<Vocabulary {...common}/>:root==='grammar'?<Grammar {...common}/>:['reading-academy','grammar-lessons'].includes(root)?<Academy key={root} view={root} navigate={navigate}/>:root==='questions'?<Questions {...common}/>:root==='telephone'?<Telephone {...common}/>:['conversation-practice','listening','vocal-delivery','body-language','presentations'].includes(root)?<Communication key={root} view={root} {...common}/>:root==='inspirations'?<Inspirations {...common}/>:root==='references'?<References/>:root==='pronunciation'?<Pronunciation {...common}/>:root==='growth'?<Journal/>:root==='library'?<Library/>:<Recorder key={route} kind={route==='voice'?'audio':'video'} {...{prompt,onSaved:afterSave,onBusy:setBusy}}/>}
 </Suspense></div></main></div>;
}
