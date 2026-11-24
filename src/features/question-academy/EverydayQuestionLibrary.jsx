import React, { useDeferredValue, useMemo, useState } from 'react';
import { Search, Mic2, X, ArrowRight } from 'lucide-react';
import { EVERYDAY_GROUPS, TENSE_QUESTIONS } from '../../config/everydayQuestions.js';
import SelectControl from '../../components/ui/SelectControl.jsx';
import '../../styles/everyday-questions.css';
const GROUP_OPTIONS=[{value:'all',label:'All everyday questions'},...EVERYDAY_GROUPS.map(g=>({value:g.id,label:g.title}))];
export default function EverydayQuestionLibrary({onPractice,tenseOnly=false}) {
  const [query,setQuery]=useState('');
  const [group,setGroup]=useState('all');
  const deferred=useDeferredValue(query);
  const normalized=deferred.trim().toLowerCase();
  const groups=useMemo(()=>EVERYDAY_GROUPS.filter(g=>group==='all'||g.id===group).map(g=>({...g,questions:g.questions.filter(q=>(q+' '+g.title).toLowerCase().includes(normalized))})).filter(g=>g.questions.length),[group,normalized]);
  const tenses=TENSE_QUESTIONS.filter(t=>[t.name,t.example,t.more,t.pattern,t.usage].join(' ').toLowerCase().includes(normalized));
  const practice=(text,label)=>onPractice({mode:'impromptu',label,prompt:'Say this question aloud, then answer it naturally: '+text});
  return <div className="everyday-library">
    <header className="everyday-library-header"><div><h2>{tenseOnly?'Question formation using different tenses':'Commonly asked English questions'}</h2><p>{tenseOnly?'Compare how the same idea changes across tenses.':'Read the questions directly, say them aloud and use them in real conversations.'}</p></div><div className="everyday-library-tools"><div className="input input-bordered"><Search size={15}/><input type="search" aria-label="Search everyday questions" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find a question…"/>{query&&<button type="button" className="btn btn-ghost btn-xs" aria-label="Clear question search" onClick={()=>setQuery('')}><X size={14}/></button>}</div>{!tenseOnly&&<SelectControl label="Question category" value={group} options={GROUP_OPTIONS} onChange={setGroup}/>}</div></header>
    {!tenseOnly&&groups.filter(g=>g.id==='essential').map(g=><section key={g.id} className="everyday-group"><div className="everyday-group-title"><h3>{g.title}</h3><p>{g.description}</p></div><ol>{g.questions.map((question,index)=><li key={question}><span className="everyday-number">{String(index+1).padStart(2,'0')}</span><span>{question}</span><button type="button" className="btn btn-ghost btn-xs" aria-label={'Practise: '+question} onClick={()=>practice(question,g.title)}><Mic2 size={15}/><span>Practise</span></button></li>)}</ol></section>)}
    {(tenseOnly||group==='all')&&tenses.length>0&&<section className="everyday-group everyday-tense"><div className="everyday-group-title"><h3>Question formation using different tenses</h3><p>Notice the auxiliary verb, subject and main verb in each pattern.</p></div><div className="everyday-tense-grid">{tenses.map(t=><article key={t.name}><span className="premium-kicker">{t.name}</span><h4>{t.example}</h4><p>{t.usage}</p><code>{t.pattern}</code><p className="everyday-extra">{t.more}</p><button type="button" className="btn btn-ghost btn-xs" onClick={()=>practice(t.example,t.name)} aria-label={'Practise: '+t.example}><Mic2 size={14}/> Practise <ArrowRight size={13}/></button></article>)}</div></section>}
    {!tenseOnly&&groups.filter(g=>g.id!=='essential').map(g=><section key={g.id} className="everyday-group"><div className="everyday-group-title"><h3>{g.title}</h3><p>{g.description}</p></div><ol>{g.questions.map((question,index)=><li key={question}><span className="everyday-number">{String(index+1).padStart(2,'0')}</span><span>{question}</span><button type="button" className="btn btn-ghost btn-xs" aria-label={'Practise: '+question} onClick={()=>practice(question,g.title)}><Mic2 size={15}/><span>Practise</span></button></li>)}</ol></section>)}
    {!groups.length&&(!tenses.length||group!=='all')&&!tenseOnly&&<p role="status" className="everyday-empty">No questions match your search.</p>}
    {tenseOnly&&!tenses.length&&<p role="status" className="everyday-empty">No tense examples match your search.</p>}
  </div>;
}
