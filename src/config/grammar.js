import { GRAMMAR_EXERCISES, ORIGINAL_GRAMMAR_EXERCISES } from '../data/grammarExercises.js';
import { dailySelection } from './dailyPractice.js';
export { GRAMMAR_EXERCISES };
export const GRAMMAR_CATEGORIES=[...new Set(GRAMMAR_EXERCISES.map(item=>item.category))];
const byId=new Map(GRAMMAR_EXERCISES.map(item=>[item.id,item]));
export const grammarOptions=item=>item.correctIndex===0?[item.correct,item.incorrect]:[item.incorrect,item.correct];
export function dailyGrammar(date,count=5){const size=Number.isFinite(Number(count))?Math.max(1,Math.min(10,Math.trunc(Number(count)))):5;// Preserve existing daily assignments for dates before the expanded rotation.
 return dailySelection(date<'2026-11-29'?ORIGINAL_GRAMMAR_EXERCISES:GRAMMAR_EXERCISES,date,size,size);}
export function gradeGrammar(id,answer){
 const item=byId.get(id);
 if(!item||!Number.isInteger(answer)||answer<0||answer>1)return null;
 return {answer,correct:answer===item.correctIndex};
}
export function normalizeGrammarAnswers(input){
 const answers={};
 if(!input||typeof input!=='object'||Array.isArray(input))return answers;
 for(const id of byId.keys()){
  const grade=gradeGrammar(id,input[id]?.answer);
  if(grade)answers[id]=grade;
 }
 return answers;
}
export function grammarSummary(date,count,answers={}){
 const completed=dailyGrammar(date,count).map(item=>answers[item.id]).filter(Boolean);
 return {completed:completed.length,correct:completed.filter(x=>x.correct===true).length};
}
