import test from 'node:test';
import assert from 'node:assert/strict';
import {LIFE_EXPRESSIONS,LIFE_QUESTIONS,WORD_USAGE,GRAMMAR_USAGE} from '../src/config/realLifeLessons.js';
import {dailyLessonSet} from '../src/config/dailyLessonLibrary.js';
import {QUESTION_SCENARIOS,questionScenario,SPOKEN_GRAMMAR} from '../src/config/dailyTraining.js';
test('daily lessons offer varied concrete contexts, complete sentence usage and natural questions',()=>{
 for(const band of [0,1,2])for(let day=1;day<=12;day++){
  const {words,expressions,questionTypes}=dailyLessonSet(band,day);
  assert.equal(words.length,10);assert.equal(expressions.length,10);assert.equal(questionTypes.length,10);
  assert.ok(words.every(w=>WORD_USAGE[w.word]&&w.situation&&w.example));
  assert.ok(expressions.every(x=>x.context&&x.meaning&&x.example&&x.situation&&x.register));
  assert.ok(new Set(expressions.map(x=>x.situation)).size>=5);
  assert.ok(questionTypes.every(q=>q.when&&q.pattern&&q.example.endsWith('?')&&q.reply&&q.situation));
  assert.ok(new Set(questionTypes.map(q=>q.situation)).size>=5);
 }
 assert.ok(LIFE_EXPRESSIONS.length>=60);assert.ok(LIFE_QUESTIONS.length>=20);
 assert.ok(SPOKEN_GRAMMAR.every(g=>GRAMMAR_USAGE[g.id]?.examples.length>=2));
 assert.ok(QUESTION_SCENARIOS.every(q=>questionScenario(q.id).reply));
});
