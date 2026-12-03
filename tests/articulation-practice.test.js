import test from 'node:test';
import assert from 'node:assert/strict';
import {articulationPlan,articulationPosition,articulationPrompt,transcriptRepetitions,validArticulationRecording} from '../src/config/articulationPractice.js';
test('eight minutes cycle eight short phrases with three-second cues',()=>{
 const p=articulationPlan(1,8);assert.equal(p.seconds,480);assert.equal(p.lines.length,8);assert.equal(new Set(p.lines).size,8);assert.equal(p.repetitions,5);
 assert.deepEqual(articulationPosition(p,0),{line:0,repeat:1,remaining:3});
 assert.equal(articulationPosition(p,14).repeat,5);assert.equal(articulationPosition(p,15).line,1);assert.equal(articulationPosition(p,480).remaining,0);assert.equal(articulationPosition(p,120).line,0);assert.equal(articulationPosition(p,120).repeat,1);
});
test('all sound lessons have eight distinct short phrases',()=>{
 for(let n=1;n<=84;n++){const p=articulationPlan(n,10);assert.equal(new Set(p.lines).size,8);assert.ok(p.lines.every(x=>x.length>=4&&x.split(' ').length<=4));}
});
test('transcript matches ignore case and punctuation, not word substitutions',()=>{
 assert.deepEqual(transcriptRepetitions(['Think three things.'],'Think three things! THINK THREE THINGS. Think tree things.'),[{line:'Think three things.',count:2}]);
});
test('only a fresh matching audio with transcript can be linked',()=>{
 const day={number:1,minutes:{articulation:8},createdAt:'2026-12-02T00:00:00Z'},record={kind:'audio',mode:'reading',prompt:articulationPrompt(1,8),transcript:'Think three things.',duration:480,createdAt:'2026-12-02T01:00:00Z'};
 assert.equal(validArticulationRecording(record,day),true);
 for(const patch of [{kind:'video'},{duration:10},{transcript:''},{prompt:'unrelated'},{createdAt:'2026-12-01T00:00:00Z'}])assert.equal(validArticulationRecording({...record,...patch},day),false);
});
