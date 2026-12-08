import React,{useMemo,useState} from 'react';
import {BookOpen,CheckCircle2,RotateCcw,ChevronDown,ArrowRight} from 'lucide-react';
import FavouriteButton from '../../../src/components/ui/FavouriteButton.jsx';
import ContextExamples from '../../../src/components/ui/ContextExamples.jsx';
import {buildRecap} from './recapModel.js';
import './daily-recap.css';
export default function DailyRecap({session,evidence,Listen,onChooseStep}){
 const recap=useMemo(()=>buildRecap(session,evidence),[session,evidence]);
 const [filter,setFilter]=useState('all'),[recall,setRecall]=useState(false);
 const groups=recap.groups.filter(g=>filter==='all'||filter==='again'||g.id===filter);
 return <section className="daily-recap" aria-label="Daily recap">
 <div className="recap-intro"><span className="offline-eyebrow">DAY {session.number} · REVISION SHEET</span><h2>Today's learning recap</h2><p>{recap.complete?'You completed all nine activities. Recall the key ideas and say a few examples aloud before finishing.':'Preview today’s assigned material. Complete the remaining activities before marking your recap finished.'}</p></div>
 <div className="recap-stats">{recap.groups.slice(0,4).map(g=><div key={g.id}><strong>{g.id==='grammar'?'1 + '+(g.rows.length-1):g.id==='questions'?session.curriculum.lessonSet.questionTypes.length:g.rows.length}</strong><small>{g.title}</small></div>)}</div>
 <div className="recap-tools"><div className="recap-filters" role="group" aria-label="Recap categories">{[['all','All'],...recap.groups.map(g=>[g.id,g.title]),['again','Practise again ('+recap.needsPractice+')']].map(([id,label])=><button key={id} type="button" className="offline-choice" aria-pressed={filter===id} onClick={()=>setFilter(id)}>{label}</button>)}</div><button className="btn btn-outline btn-sm" aria-pressed={recall} onClick={()=>setRecall(x=>!x)}><RotateCcw size={14}/>{recall?'Show answers':'Recall first'}</button></div>
 {filter==='again'&&recap.needsPractice===0&&<p>No words or expressions rated for further practice, and no missed grammar answers recorded.</p>}
 {groups.map(g=>{const rows=g.rows.filter(x=>filter!=='again'||x.needsPractice);if(!rows.length)return null;return <section key={g.id} className="recap-group"><header><h3>{g.title} <small>· {rows.length}</small></h3>{g.id!=='other'&&<button className="btn btn-ghost btn-sm" onClick={()=>onChooseStep(g.id)}>Open practice <ArrowRight size={13}/></button>}</header>{rows.map((row,i)=><article className="recap-row" key={row.id||i}><div className="recap-row-head"><span className="recap-number">{String(i+1).padStart(2,'0')}</span><strong>{row.title}</strong>{row.needsPractice&&<small className="recap-retry">Practise again</small>}{row.rating==='remembered'&&<CheckCircle2 size={14} aria-label="Recalled"/>}<FavouriteButton kind={row.kind} item={row.item} compact title={row.kind==='word'||row.kind==='expression'?undefined:row.title}/>{(row.kind==='word'||row.kind==='expression'||row.kind==='question-type'||row.kind==='question')&&<Listen text={row.kind==='question-type'?row.example:row.title} compact label={'Listen to '+row.title}/>}</div>
 {recall?<details><summary>Reveal meaning and example</summary><RecapAnswer row={row} Listen={Listen}/></details>:<RecapAnswer row={row} Listen={Listen}/>}
 </article>)}</section>;})}
 </section>;
}
function RecapAnswer({row,Listen}){return <div className="recap-answer">{row.meaning&&<p>{row.meaning}</p>}{row.example&&<p><strong>Example:</strong> {row.example}</p>}{row.answer&&<p><strong>Reference answer:</strong> {row.answer}</p>}{row.explanation&&<p className="recap-preserve">{row.explanation}</p>}{row.response&&<p className="recap-response"><strong>Your practice:</strong> {row.response}</p>}{(row.kind==='word'||row.kind==='expression')&&<details><summary>All contextual examples <ChevronDown size={13}/></summary><ContextExamples item={row.item} kind={row.kind} renderAudio={(sentence,i)=><Listen text={sentence} compact label={'Listen to example '+(i+1)}/>}/></details>}</div>;}
