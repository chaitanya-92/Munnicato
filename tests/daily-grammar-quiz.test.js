import test from 'node:test';
import assert from 'node:assert/strict';
import {SPOKEN_GRAMMAR,publicTraining} from '../src/config/dailyTraining.js';
import {dailyGrammarQuiz,gradeDailyGrammarQuiz} from '../src/config/dailyGrammarQuiz.js';
test('every rule generates five distinct, deterministic two-option questions with explanations',()=>{
 for(const rule of SPOKEN_GRAMMAR)for(let day=1;day<=84;day++){
  const quiz=dailyGrammarQuiz(rule,day);assert.equal(quiz.length,5);assert.equal(new Set(quiz.map(x=>x.id)).size,5);assert.equal(new Set(quiz.map(x=>x.options[x.correctIndex])).size,5);
  assert.ok(quiz.every(q=>q.options.length===2&&q.options[0]!==q.options[1]&&q.explanation&&[0,1].includes(q.correctIndex)));
  assert.deepEqual(quiz,dailyGrammarQuiz(rule,day));assert.equal(quiz[0].options[quiz[0].correctIndex],rule.correct);
 }
});
test('quiz completion requires valid selections for all five; incorrect answers still permit learning progress',()=>{
 const quiz=dailyGrammarQuiz(SPOKEN_GRAMMAR[0],1),answers=Object.fromEntries(quiz.map(q=>[q.id,1-q.correctIndex]));
 assert.equal(gradeDailyGrammarQuiz(quiz,{},null,'now'),null);
 assert.equal(gradeDailyGrammarQuiz(quiz,{...answers,extra:1},null,'now'),null);
 const result=gradeDailyGrammarQuiz(quiz,answers,null,'now');assert.equal(result.done,true);assert.equal(result.quiz.correct,0);assert.equal(result.firstCorrect,false);assert.equal(result.completedAt,'now');
});
test('existing completed sentence, original score and completion date survive quiz addition',()=>{
 const quiz=dailyGrammarQuiz(SPOKEN_GRAMMAR[0],1),answers=Object.fromEntries(quiz.map(q=>[q.id,q.correctIndex]));
 const old={done:true,correct:true,firstCorrect:false,answer:1,attempts:2,sentence:'Did you go there?',completedAt:'before'};
 const result=gradeDailyGrammarQuiz(quiz,answers,old,'now');assert.equal(result.sentence,old.sentence);assert.equal(result.firstCorrect,false);assert.equal(result.completedAt,'before');assert.equal(result.quiz.correct,5);assert.equal(result.attempts,2);
});
