import test from 'node:test';
import assert from 'node:assert/strict';
import {GAMES,GAME_GROUPS,activeCredit,utcWeek,addStats,validAlias} from '../src/config/playground.js';
import {makeRound,publicRound,gradeRound,wordleMarks} from '../src/config/playgroundRounds.js';
test('all 49 games have functional round engines and gradeable results',()=>{
 assert.equal(GAMES.length,49);assert.equal(new Set(GAMES.map(x=>x.id)).size,49);assert.equal(GAME_GROUPS.length,6);
 for(const game of GAMES)for(let i=0;i<12;i++){
  const round=makeRound(game.id,'test-'+i),p=publicRound(round);assert.equal(round.engine,game.engine,game.id);
  if(round.questions){assert.equal(round.questions.length,5,game.id);assert.ok(round.questions.every(q=>q.choices.length>=2&&q.choices[q.correct]&&q.why),game.id);assert.ok(p.questions.every(q=>!('correct'in q)&&!('why'in q)));assert.equal(gradeRound(round,round.questions.map(q=>q.correct)).points,round.engine==='listen'?0:100);}
  if(round.engine==='wordle'){assert.equal(p.answer,undefined);assert.equal(gradeRound(round,[round.answer]).points,100);}
  if(round.engine==='order'){assert.equal(p.answer,undefined);assert.equal(gradeRound(round,round.answer).points,100);}
  if(round.engine==='groups'){assert.equal(p.sets,undefined);assert.equal(gradeRound(round,round.sets.map(x=>x.slice(1))).points,100);}
  if(round.engine==='crossword'){assert.equal(round.across[0],round.down[0]);assert.equal(p.across,undefined);assert.equal(gradeRound(round,[round.across,round.down]).points,100);}
  if(['chat','speech'].includes(round.engine)){assert.ok(round.prompt);assert.equal(gradeRound(round,[]).points,0);}
 }
});
test('invalid answers do not receive points',()=>{const round=makeRound('grammar-battle','test');assert.throws(()=>gradeRound(round,[999,0,0,0,0]));assert.throws(()=>gradeRound(round,[]));assert.throws(()=>gradeRound(makeRound('word-connections','test'),[['rain','rain','rain','rain']]));});
test('duplicate letters, short pulses and weekly boundaries',()=>{assert.deepEqual(wordleMarks('ALLEY','APPLE'),[2,1,0,1,0]);assert.equal(activeCredit(1000,31000),30);assert.equal(activeCredit(1000,1001),0);assert.equal(activeCredit(1000,60000),0);assert.equal(utcWeek(Date.parse('2026-12-06T23:00:00Z')),'2026-11-30');assert.equal(addStats({gamesPlayed:2},{gamesPlayed:1}).gamesPlayed,3);assert.equal(validAlias('Learner 123'),true);assert.equal(validAlias('me@example.com'),false);});
