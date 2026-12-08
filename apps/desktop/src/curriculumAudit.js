import {validContextExamples} from '../../../src/config/contextExamples.js';
import {auditStandalone} from './standaloneAudit.js';
import {makeSession} from './trainingModel.js';
import {VOCABULARY_LIBRARY} from '../../../src/config/vocabularyLibrary.js';
import {SPEAKING_INSPIRATIONS} from '../../../src/config/speakingInspirations.js';
import {defaultStyle,styleAssignment} from '../../../src/config/speakingStyle.js';
export function auditCurriculum(){
 const failures=[],bands=[],valid=x=>typeof x==='string'&&x.trim().length>0;
 let checked=0;
 function check(s,tag){
 checked++;const {words,expressions,questionTypes}=s.curriculum.lessonSet;
 const checks=[
 ['word count',words.length===10&&new Set(words.map(x=>x.word.toLowerCase())).size===10],
 ['word meaning, IPA and examples',words.every(x=>[x.word,x.meaning,x.ipa,x.example,x.note].every(valid)&&x.spokenCore)],
 ['expression count and keys',expressions.length===10&&new Set(expressions.map(x=>x.id)).size===10&&new Set(expressions.map(x=>x.text.toLowerCase())).size===10],
 ['expression context and usage',expressions.every(x=>[x.text,x.meaning,x.example,x.context,x.register,x.note].every(valid)&&x.spokenCore)],
 ['five contextual examples per curated item',words.every(x=>validContextExamples(x,'word'))&&expressions.every(x=>validContextExamples(x,'expression'))],
 ['question count and keys',questionTypes.length===10&&new Set(questionTypes.map(x=>x.id)).size===10],
 ['question examples',questionTypes.every(x=>[x.title,x.example,x.reply,x.pattern].every(valid))],
 ['grammar keys',s.curriculum.grammar.quiz.length===5&&s.curriculum.grammar.quiz.every(q=>q.options.length===2&&q.options[q.correctIndex]&&valid(q.explanation))],
 ['reading/listening answer keys',[s.reading,s.listening].every(q=>q&&valid(q.passage)&&valid(q.question)&&Number.isInteger(q.correct)&&q.options[q.correct])],
 ['speaking prompt',valid(s.prompt)&&valid(s.drill?.action)],
 ['daily transfer scenario',valid(s.scenario?.situation)&&valid(s.scenario?.theme)],
 ['articulation contrasts',valid(s.articulation?.cue)&&s.articulation.pairs.length>=3&&valid(s.articulation.sentence)],
 ['90-day progression',s.intensive?.day===s.number&&valid(s.intensive.action)&&valid(s.intensive.goal)],
 ['time allocation',Object.values(s.allocation).reduce((a,b)=>a+b,0)===s.minutes]
 ];for(const [label,pass] of checks)if(!pass)failures.push(tag+': '+label);
 }
 for(const level of ['A1','B1','C1']){
  const words=new Set(),phrases=new Set(),questions=new Set(),topics=new Set();
  for(let number=1;number<=90;number++){
   try{const s=makeSession({number,profile:{level,minutes:[45,60,90][(number-1)%3]}},null,'2026-12-05',VOCABULARY_LIBRARY);
   check(s,level+' day '+number);s.curriculum.lessonSet.words.forEach(x=>words.add(x.word.toLowerCase()));s.curriculum.lessonSet.expressions.forEach(x=>phrases.add(x.text.toLowerCase()));s.curriculum.lessonSet.questionTypes.forEach(x=>questions.add(x.id));topics.add(s.prompt);}catch(e){failures.push(level+' day '+number+': '+String(e));}
  }
  bands.push({level,uniqueWords:words.size,uniqueExpressions:phrases.size,uniqueQuestionLessons:questions.size,uniqueSpeakingPrompts:topics.size});
 }
 for(const speaker of SPEAKING_INSPIRATIONS)for(const [band,level] of ['A1','B1','C1'].entries()){
  try{const style=styleAssignment(defaultStyle(speaker.id),1,band);check(makeSession({number:1,profile:{level,minutes:60},style},null,'2026-12-05',VOCABULARY_LIBRARY),level+' '+speaker.id);}catch(e){failures.push(speaker.id+': '+String(e));}
 }
 const standalone=auditStandalone();failures.push(...standalone.failures);
 return {checked,bands,failures,standalone,librarySize:VOCABULARY_LIBRARY.length,scope:'Structural audit of actual compiled content; editorial correctness and usefulness still require review.'};
}
