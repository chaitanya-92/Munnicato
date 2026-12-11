import React,{lazy,Suspense,useCallback,useEffect,useLayoutEffect,useRef,useState} from 'react';
import {Gamepad2,Shuffle,ArrowRight,ArrowLeft,MessageCircle,Mic,BookOpen,Brain,Headphones,Users,Trophy,Search,Clock,CheckCircle2} from 'lucide-react';
import {motion,useReducedMotion} from 'motion/react';
import {useStudioMotion} from '../components/motion/StudioMotionPolicy.jsx';
import {WorkspacePage,WorkspacePageHeader} from '../components/workspace/WorkspaceLayout.jsx';
import {AnimatedTabs} from '../components/motion/PremiumMotion.jsx';
import {GAMES,GAME_GROUPS,gameById} from '../config/playground.js';
import {gameRequest} from '../features/playground/api.js';
import {QuizGame,WordleGame,OrderGame,GroupsGame,CrosswordGame,SpeechGame,ChatGame} from '../features/playground/GameEngines.jsx';
import '../styles/playground.css';
import '../styles/professional-playground.css';
import {curateGames} from '../features/playground/professionalCatalog.ts';
const curatedGames=curateGames(GAMES);
const CetArcade=lazy(()=>import('../features/cet-arcade/CetArcade.jsx'));
const RcMaster=lazy(()=>import('../features/rc-master/RcMaster.jsx'));
const icons={conversation:MessageCircle,speaking:Mic,words:BookOpen,reasoning:Brain,listening:Headphones,social:Users};
const engines={quiz:QuizGame,listen:QuizGame,wordle:WordleGame,order:OrderGame,groups:GroupsGame,crossword:CrosswordGame,speech:SpeechGame,chat:ChatGame};
function Result({game,round,result,onAgain,onExit}){
 return <div className="pg-engine pg-result" role="status"><CheckCircle2 size={36}/><h2>Session complete</h2><p>{result.counted?'Your game has been added to your activity.':'Private or unranked practice completed.'}</p>{!['speech','chat','listen'].includes(round.engine)&&<div className="pg-score">{result.points} <span>/ 100 points</span></div>}{result.rankedPoints!==result.points&&<p>Ranked points: {result.rankedPoints}</p>}{result.results?.map((x,i)=><div key={i} className={'pg-review '+(x.ok?'pg-right':'pg-wrong')}><strong>{i+1}. {x.ok?'Correct':'Review this answer'}</strong><p>{round.questions[i].prompt}</p><p>Answer: {round.questions[i].choices[x.correct]}</p><p>{x.why}</p></div>)}{result.answer&&<p className="pg-passage">{result.answer}</p>}{result.evidence&&<div className="pg-passage"><strong>Transcript feedback</strong><p>{result.evidence.wordCount} recognised words.</p>{game.id==='forbidden-words'&&<p>Recognised forbidden words: {result.evidence.recognizedForbidden.join(', ')||'None detected'}.</p>}<p>{result.evidence.feedback||'No coaching feedback returned.'}</p></div>}<div className="pg-controls"><button className="btn btn-outline" onClick={onExit}>Back to library</button><button className="btn btn-primary" onClick={onAgain}>Practise again</button></div></div>;
}
export default function PlaygroundView({view,category='all',navigate,connected,onPendingChange,onNavigationBlockChange,accountId='guest'}){
 const [cetOpen,setCetOpen]=useState(false),[rcOpen,setRcOpen]=useState(false);
 const [query,setQuery]=useState(''),[game,setGame]=useState(null),[round,setRound]=useState(null),[result,setResult]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[captureBusy,setCaptureBusy]=useState(false),[stats,setStats]=useState(null);
 const lock=useRef(false),alive=useRef(true),reduced=useReducedMotion(),policy=useStudioMotion();
 useEffect(()=>{alive.current=true;if(connected)gameRequest('/me').then(x=>{if(alive.current)setStats(x.stats);}).catch(()=>{});return()=>{alive.current=false;};},[connected]);
 useLayoutEffect(()=>{
  onNavigationBlockChange?.(Boolean(busy||captureBusy||(round&&!result)));
  return()=>onNavigationBlockChange?.(false);
 },[busy,captureBusy,round,result,onNavigationBlockChange]);
 const pendingChange=useCallback(v=>{setCaptureBusy(v);onPendingChange?.(v);},[onPendingChange]);
 async function start(g){if(lock.current||captureBusy)return;lock.current=true;setBusy(true);setError('');try{const r=await gameRequest('/start','POST',{game:g.id});if(alive.current){setGame(g);setRound(r);setResult(null);}}catch(e){if(alive.current)setError(e.message);}finally{lock.current=false;if(alive.current)setBusy(false);}}
 async function finish(answers,extra={}){if(lock.current)return false;lock.current=true;setBusy(true);setError('');try{const r=await gameRequest('/round/'+round.id+'/finish','POST',{answers,...extra});if(alive.current){setResult(r);setCaptureBusy(false);onPendingChange?.(false);gameRequest('/me').then(x=>{if(alive.current)setStats(x.stats);}).catch(()=>{});}return true;}catch(e){if(alive.current)setError(e.message);return false;}finally{lock.current=false;if(alive.current)setBusy(false);}}
 const exit=()=>{if(captureBusy||busy)return;setGame(null);setRound(null);setResult(null);setError('');};
 useEffect(()=>{if(!captureBusy&&!busy){setGame(null);setRound(null);setResult(null);setCetOpen(false);setRcOpen(false);}},[category]);
 const filtered=curatedGames.filter(g=>(category==='all'||g.category===category)&&[g.title,g.description,g.benefit].join(' ').toLowerCase().includes(query.toLowerCase()));
 const surprise=()=>{if(filtered.length)start(filtered[Math.floor(Math.random()*filtered.length)]);};
 const Engine=round&&engines[round.engine];
 if(rcOpen)return <Suspense fallback={<p role="status">Loading RC Master…</p>}><RcMaster accountId={accountId} onExit={()=>setRcOpen(false)}/></Suspense>;
 if(cetOpen)return <Suspense fallback={<p role="status">Loading CET English Arcade…</p>}><CetArcade accountId={accountId} onExit={()=>setCetOpen(false)}/></Suspense>;
 return <WorkspacePage family="dashboard" className="pg-page pg-professional"><WorkspacePageHeader title={game?game.title:'Performance Lab'} description={game?game.description:'Sharpen your thinking, listening and communication with purposeful short sessions.'} actions={<><button className="btn btn-outline btn-sm" disabled={captureBusy||busy} onClick={()=>navigate('leaderboards')}><Trophy size={15}/> Leaderboards</button><button className="btn btn-outline btn-sm" disabled={captureBusy||busy} onClick={()=>navigate('activity-insights')}><Clock size={15}/> Activity</button></>}/>
 {error&&<p role="alert" className="pg-error">{error}</p>}
 {game&&round?<><div className="pg-controls"><button className="btn btn-outline btn-sm" disabled={captureBusy||busy} onClick={exit}><ArrowLeft size={15}/> All sessions</button><span className="pg-muted">{GAME_GROUPS.find(x=>x[0]===game.category)?.[1]}</span></div><div className="pg-workspace" data-no-word-lookup={round.engine==='chat'?true:undefined}>{result?<Result {...{game,round,result}} onAgain={()=>start(game)} onExit={exit}/>:<Engine key={round.id} {...{round,game,finish,busy}} onPendingChange={pendingChange}/>}</div></>:<>
 {(category==='all'||category==='reasoning'||category==='words')&&<div className="pg-hero cet-entry"><div><span className="muni-page-kicker">MAH MBA CET · MCA CET</span><h2>CET English Arcade</h2><p>Exam-focused grammar, vocabulary and jumbles. No beginner or reading-comprehension questions.</p></div><button className="btn btn-primary" onClick={()=>setCetOpen(true)}>Open CET Arcade <ArrowRight size={16}/></button></div>}
 {(category==='all'||category==='reasoning')&&<div className="pg-hero cet-entry"><div><span className="muni-page-kicker">MAH MBA CET · READING COMPREHENSION</span><h2>RC Master</h2><p>Learn passage mapping, find evidence, eliminate traps and practise timed passages.</p></div><button className="btn btn-primary" onClick={()=>setRcOpen(true)}>Open RC Master <ArrowRight size={16}/></button></div>}
 <div className="pg-hero"><div><span className="muni-page-kicker">FOCUSED PRACTICE</span><h2>Make your next break meaningful.</h2><p>A short communication challenge from your selected collection.</p></div><button className="btn btn-primary" disabled={!connected||busy||!filtered.length} onClick={surprise}><Shuffle size={17}/> Choose a session</button><div className="pg-hero-stat"><strong>{stats?.gamesPlayed??'—'}</strong><span>Ranked sessions</span></div></div>
 <div className="pg-toolbar"><AnimatedTabs namespace="playground-categories" className="recording-library-tabbar" itemClassName="recording-library-tab" ariaLabel="Game categories" items={[{value:'all',label:'All games'},...GAME_GROUPS.map(([value,label])=>({value,label}))]} value={category} onChange={v=>navigate(v==='all'?'playground':'playground-'+v)} rounded={false}/><label className="pg-search"><Search size={16}/><input aria-label="Search games" placeholder="Search sessions…" value={query} onChange={e=>setQuery(e.target.value)}/></label></div>
 <div className="pg-catalog" aria-label="Communication practice library">{filtered.map((g,i)=>{const Icon=icons[g.category]||Gamepad2;return <motion.button type="button" key={g.id} initial={reduced||policy.disabled?false:{opacity:0,y:5}} animate={{opacity:1,y:0}} transition={{duration:.18,delay:Math.min(i,7)*.025}} whileHover={reduced||policy.disabled?undefined:{y:-2}} whileTap={reduced||policy.disabled?undefined:{scale:.99}} className="pg-game-card" data-category={g.category} disabled={busy||!connected} onClick={()=>start(g)}><span className="pg-icon"><Icon size={20}/></span><div><strong>{g.title}</strong><p>{g.benefit}</p><span className="pg-muted">{g.engine==='chat'?'AI conversation · up to 8 turns':g.engine==='speech'?'Speaking · 1–2 min':g.engine==='listen'?'Listening · 5 rounds':'Focused practice'}</span></div><ArrowRight size={17} className="pg-arrow"/></motion.button>;})}{!filtered.length&&<p>No matching games. Try another search.</p>}</div>{!connected&&<p>Connect your account to start a game.</p>}</>}
 </WorkspacePage>;
}
