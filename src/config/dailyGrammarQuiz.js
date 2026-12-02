import {GRAMMAR_EXERCISES} from '../data/grammarExercises.js';
const category={did:'Questions & word order',have:'Tenses & verb forms',could:'Modals & conditionals',would:'Modals & conditionals',perfect:'Tenses & verb forms','past-perfect':'Tenses & verb forms',should:'Modals & conditionals','modal-perfect':'Modals & conditionals',articles:'Articles & countability',prepositions:'Prepositions & word partnerships',agreement:'Subject–verb agreement',conditional:'Modals & conditionals',questions:'Questions & word order',negative:'Tenses & verb forms'};
// Stable rotation based on the assigned grammar rule and training day.
export function dailyGrammarQuiz(rule,number){
 const bank=GRAMMAR_EXERCISES.filter(x=>x.correct!==rule.correct&&x.incorrect!==rule.incorrect);
 const focus=bank.filter(x=>x.category===category[rule.id]);
 const mixed=bank.filter(x=>x.category!==category[rule.id]);
 const selected=[{...rule,id:'daily-rule-'+rule.id,category:rule.title}];
 function pick(pool,count,offset){for(let i=0;i<pool.length&&count>0;i++){const item=pool[(offset+i)%pool.length];if(selected.some(x=>x.id===item.id||x.correct===item.correct||x.incorrect===item.incorrect))continue;selected.push(item);count--;}}
 pick(focus,2,(number-1)*2);
 pick(mixed,2,(number-1)*2);
 if(selected.length<5)pick(bank,5-selected.length,number-1);
 return selected.map((item,i)=>({id:item.id,category:item.category,options:(number+i)%2?[item.incorrect,item.correct]:[item.correct,item.incorrect],correctIndex:(number+i)%2?1:0,explanation:item.explanation}));
}
export function gradeDailyGrammarQuiz(quiz,answers,old,now){
 if(!answers||typeof answers!=='object'||Array.isArray(answers)||Object.keys(answers).length!==quiz.length||!quiz.every(q=>Object.hasOwn(answers,q.id)&&Number.isInteger(answers[q.id])&&[0,1].includes(answers[q.id])))return null;
 const checked=Object.fromEntries(quiz.map(q=>[q.id,{answer:answers[q.id],correct:answers[q.id]===q.correctIndex}]));
 const correct=Object.values(checked).filter(x=>x.correct).length;
 return {...old,done:true,answer:old?.answer??answers[quiz[0].id],correct:old?.done?old.correct:correct===quiz.length,firstCorrect:old?.firstCorrect??(correct===quiz.length),attempts:old?.attempts??1,completedAt:old?.done&&old.completedAt?old.completedAt:now,quiz:{answers:checked,correct,total:quiz.length,completedAt:now},evidence:'completed two-option grammar practice; corrections reviewed'};
}
