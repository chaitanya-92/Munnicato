import {ADVANCED_DRILLS} from './advancedDrills.js';
import {SOUND_LESSONS} from '../../../src/config/pronunciation.js';
import {MINIMAL_PAIRS,TONGUE_TWISTERS,SHADOWING,RHYTHM} from '../../../src/config/speechTraining.js';
import {TELEPHONE_LESSONS} from '../../../src/config/telephoneConversations.js';
import {RC_LESSONS,GRAMMAR_LESSONS,RC_PASSAGES} from '../../../src/config/englishAcademy.js';
import {COMMUNICATION_DRILLS,LISTENING_LESSONS} from '../../../src/data/communicationCurriculum.js';
import {SPEAKING_TOPICS} from '../../../src/config/speakingTopics.js';
const text=x=>typeof x==='string'&&x.trim().length>0;
const fields=(x,names)=>names.every(k=>text(x[k]));
const array=(x,n=1)=>Array.isArray(x)&&x.length>=n&&x.every(text);
const answer=(options,correct,why)=>array(options,2)&&Number.isInteger(correct)&&correct>=0&&correct<options.length&&text(why);
export function auditStandalone(){
 const failures=[],counts={};
 function check(name,items,validate){
  counts[name]=items.length;const seen=new Set();
  for(const item of items){if(!text(item.id)||seen.has(item.id))failures.push(name+': invalid or duplicate id '+item.id);seen.add(item.id);
  if(!validate(item))failures.push(name+': incomplete '+item.id);}
 }
 check('sound lessons',SOUND_LESSONS,x=>fields(x,['ipa','name','jaw','lips','tongue','air','sentence','mistake'])&&array(x.words,3)&&x.pairs.every(p=>array(p,2)));
 check('minimal pairs',MINIMAL_PAIRS,x=>text(x.sound)&&array(x.words,2)&&x.words[0]!==x.words[1]);
 check('tongue twisters',TONGUE_TWISTERS,x=>fields(x,['sound','text','level']));
 check('shadowing',SHADOWING,x=>fields(x,['text','cue','level']));
 check('rhythm',RHYTHM,x=>fields(x,['text','cue','type','sample']));
 check('telephone',TELEPHONE_LESSONS,x=>fields(x,['category','title','context','say','mistake','correction','cue','exercise'])&&array(x.replies,2)&&array(x.alternatives,2)&&x.dialogue.every(d=>fields(d,['speaker','text'])));
 check('grammar lessons',GRAMMAR_LESSONS,x=>fields(x,['title','rule','example','question'])&&array(x.steps)&&answer(x.options,x.correct,x.why));
 check('reading lessons',RC_LESSONS,x=>fields(x,['title','rule','example','question'])&&array(x.steps)&&answer(x.options,x.correct,x.why));
 check('reading passages',RC_PASSAGES,x=>fields(x,['title','passage'])&&x.questions.length>0&&x.questions.every(([q,o,c,w])=>text(q)&&answer(o,c,w)));
 check('communication drills',[...COMMUNICATION_DRILLS,...ADVANCED_DRILLS],x=>fields(x,['kind','title','instruction','action','review'])&&[0,1,2].includes(x.band));
 check('new worked examples',ADVANCED_DRILLS,x=>fields(x,['example','source']));
 check('listening lessons',LISTENING_LESSONS,x=>fields(x,['title','passage','question'])&&answer(x.options,x.correct,x.explanation));
 check('speaking topics',SPEAKING_TOPICS,x=>fields(x,['title','category','difficulty']));
 return {counts,failures,scope:'Structural checks only; no claim of independent editorial or clinical validation.'};
}
