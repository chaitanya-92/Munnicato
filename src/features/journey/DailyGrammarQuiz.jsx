import React,{useState} from 'react';
import {Check,X} from 'lucide-react';
import AsyncButton from '../../components/ui/AsyncButton.jsx';
import {ListenButton} from './JourneyControls.jsx';

export default function DailyGrammarQuiz({quiz,entry,save,saving}){
 const [answers,setAnswers]=useState(()=>Object.fromEntries(Object.entries(entry?.quiz?.answers||{}).map(([id,value])=>[id,value.answer])));
 const answered=quiz.filter(q=>Object.hasOwn(answers,q.id)).length;
 const correct=quiz.filter(q=>answers[q.id]===q.correctIndex).length;
 const saved=!!entry?.quiz;
 return <section className="daily-grammar-quiz" aria-label="Daily grammar questions">
  <div className="daily-grammar-heading"><h3>Choose the correct sentence</h3><span className="journey-meta" aria-live="polite">{answered} / {quiz.length} answered</span></div>
  <p className="journey-meta">Tap an answer for an immediate explanation. Say the correct sentence aloud. No typing required.</p>
  {quiz.map((q,i)=>{
   const choice=answers[q.id],attempted=choice!==undefined;
   return <article className="daily-grammar-question" key={q.id}>
    <div className="daily-grammar-heading"><strong>{String(i+1).padStart(2,'0')} · {q.category}</strong>{attempted&&<span className="journey-meta">{choice===q.correctIndex?'Correct':'Review correction'}</span>}</div>
    <div role="group" aria-label={'Question '+(i+1)+' — '+q.category} className="daily-grammar-options">
    {q.options.map((text,n)=><button type="button" key={n} className={'btn btn-outline daily-grammar-option'+(attempted&&n===q.correctIndex?' grammar-answer-correct':attempted&&n===choice?' grammar-answer-incorrect':'')} aria-pressed={choice===n} aria-disabled={attempted||saving} onClick={()=>{if(!attempted&&!saving)setAnswers(old=>Object.hasOwn(old,q.id)?old:{...old,[q.id]:n});}}><span>{String.fromCharCode(65+n)}. {text}</span>{attempted&&n===q.correctIndex?<Check size={16}/>:attempted&&n===choice?<X size={16}/>:null}</button>)}
    </div>
    {attempted&&<div className="daily-grammar-explanation studio-fade" role="status"><div><strong>{choice===q.correctIndex?'Correct!':'Not quite. Correct answer: '+String.fromCharCode(65+q.correctIndex)}</strong><p>{q.explanation}</p></div><ListenButton compact text={q.options[q.correctIndex]}/></div>}
   </article>;
  })}
  {answered===quiz.length&&<p role="status" className="journey-meta">{correct} / {quiz.length} correct on first selection. Read the corrections before moving on.</p>}
  <div className="journey-actions"><AsyncButton className="btn btn-primary btn-sm" pending={saving} disabled={answered!==quiz.length||saved} onClick={()=>save({quizAnswers:answers})}>{saved?'Saved':'Save grammar practice'}</AsyncButton></div>
  {entry?.done&&!saved&&<p className="journey-meta">Your earlier completion is preserved. This quiz adds new practice evidence.</p>}
 </section>;
}
