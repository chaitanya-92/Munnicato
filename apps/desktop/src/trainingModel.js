import {intensiveDay,recordingPrompt} from './intensivePlan.js';
import {ADVANCED_DRILLS} from './advancedDrills.js';
// Shared editorial curriculum; no generated or AI-rated learning content.
import {spokenLessonSet} from '../../../src/config/spokenEnglishCore.js';
import {scenarioForDay,articulationForDay} from './deliberatePractice.js';
import {localDay} from '../../../src/config/dailyPractice.js';
import {publicTraining,trainingAssignment,trainingUnit,trainingMinutes,TRAINING_TASKS} from '../../../src/config/dailyTraining.js';
import {telephoneAssignment} from '../../../src/config/telephoneConversations.js';
import {COMMUNICATION_DRILLS,LISTENING_LESSONS} from '../../../src/data/communicationCurriculum.js';
import {RC_LESSONS} from '../../../src/config/englishAcademy.js';
import {SPEAKING_TOPICS} from '../../../src/config/speakingTopics.js';
import {styleAssignment,stylePrompt} from '../../../src/config/speakingStyle.js';
export const LABELS={vocabulary:'Vocabulary',expressions:'Expressions',grammar:'Grammar',questions:'Questions Academy',articulation:'Articulation',listening:'Listening & comprehension',guided:'Communication skills',record:'Five-minute recording',review:'Self-review'};
const focusKinds=['body','delivery','conversation','delivery','conversation','listening','presentation','presentation','body','presentation','conversation','presentation'];
export function sessionKey(journey,date=localDay()){return journey?'training:cycle-day:'+journey.number:'training:date:'+date;}
export function makeSession(journey,style,date=localDay(),dictionary=[]){
 const number=journey?.number||Math.max(1,Math.floor((Date.parse(date+'T00:00:00Z')-Date.UTC(2026,0,1))/86400000)+1);
 const level=journey?.profile?.level||'B1',minutes=journey?.profile?.minutes||60,band=Math.max(0,Math.floor(['A1','A2','B1','B2','C1','C2'].indexOf(level)/2));
 const intensive=journey&&number<=90?intensiveDay(number):null;
 const chosen=journey?journey.style||null:styleAssignment(style,number,band);
 const assignments={...trainingAssignment(band,number),...telephoneAssignment(band,number)};
 const curriculum=publicTraining({assignments,number,style:chosen});
 // Everyday sentence-building vocabulary replaces arbitrary dictionary rotation.
 const spoken=spokenLessonSet(number,band);
 curriculum.lessonSet={...curriculum.lessonSet,...spoken};
 if(spoken.words.length!==10||spoken.expressions.length!==10||curriculum.lessonSet.questionTypes.length!==10)throw Error('Incomplete spoken-English lesson set.');
 const pool=LISTENING_LESSONS.filter(x=>x.band===band),listening=pool[(number-1)%pool.length];
 const kind=intensive?(number<=15?['delivery','conversation','body'][(number-1)%3]:number<=30?'conversation':number<=45?['delivery','conversation'][(number-1)%2]:number<=60?['conversation','presentation'][(number-1)%2]:number<=75?['presentation','delivery','body'][(number-1)%3]:['presentation','conversation','delivery','body'][(number-1)%4]):focusKinds[Math.floor(((number-1)%84)/7)],drills=[...COMMUNICATION_DRILLS,...ADVANCED_DRILLS].filter(x=>x.band===band&&x.kind===(kind==='listening'?'conversation':kind));
 const drill=drills[(number-1)%drills.length];
 const topicPool=SPEAKING_TOPICS.filter(x=>x.difficulty===['Easy','Medium','Hard'][band]);
 const topic=topicPool[(number-1)%topicPool.length]||SPEAKING_TOPICS[(number-1)%SPEAKING_TOPICS.length];
 const readingUnit=trainingUnit(assignments.unit),reading={...readingUnit,strategy:RC_LESSONS[(number-1)%RC_LESSONS.length]};
 return {version:2,spokenCoreVersion:1,intensive,number,date,level,minutes,band,scenario:scenarioForDay(number),articulation:articulationForDay(number),reading,allocation:trainingMinutes(minutes),style:chosen,curriculum,listening,drill,prompt:intensive?recordingPrompt(intensive,chosen?chosen.cue:drill.action):chosen?stylePrompt(chosen):topic.title+' Give a main point, reason, real example and conclusion. '+drill.action};
}
const validText=x=>typeof x==='string'&&x.trim().split(/\s+/).length>=3;
export function checkStep(session,step,evidence){
 const t=session.curriculum, e=evidence||{};
 if(step==='vocabulary'||step==='expressions'){
   const list=step==='vocabulary'?t.lessonSet.words:t.lessonSet.expressions;
   return list.length===10&&list.every(x=>['again','remembered'].includes(e.ratings?.[x.word||x.id])&&validText(e.examples?.[x.word||x.id]));
 }
 if(step==='grammar')return t.grammar.quiz.length===5&&t.grammar.quiz.every(q=>Number.isInteger(e.answers?.[q.id])&&[0,1].includes(e.answers[q.id])&&e.reviewed?.[q.id]===true);
 if(step==='questions')return t.lessonSet.questionTypes.length===10&&t.lessonSet.questionTypes.every(q=>validText(e.responses?.[q.id]));
 if(step==='articulation')return Number(e.seconds)>=120&&validText(e.reflection);
 if(step==='listening')return Number.isInteger(e.answer)&&e.answer>=0&&e.answer<session.listening.options.length&&e.reviewed===true&&validText(e.summary)&&(!session.reading||(Number.isInteger(e.readingAnswer)&&e.readingAnswer>=0&&e.readingAnswer<session.reading.options.length&&e.readingReviewed===true&&validText(e.readingSummary)));
 if(step==='guided')return validText(e.reflection)&&(!t.telephone.length||t.telephone.every(x=>validText(e.responses?.[x.id])));
 if(step==='record')return typeof e.recordingId==='string'&&Number(e.duration)>=295&&e.kind==='video';
 if(step==='review')return Boolean(e.recordingId&&e.listened&&e.watched&&validText(e.reflection));
 return false;
}
export function doneSteps(session,evidence){return TRAINING_TASKS.filter(k=>checkStep(session,k,evidence[k])&&(session.version<2||evidence[k]?.submitted===true));}
export function nextReviewDate(date,rating,streak=0){
 const intervals=[1,3,7,14,30];const days=rating==='again'?1:intervals[Math.min(Math.max(0,streak),intervals.length-1)];
 const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10);
}

// Preserve submitted and in-progress evidence. Only untouched language sections are upgraded.
export function upgradeUntouchedSpokenLessons(saved){
 if(!saved?.session||saved.session.spokenCoreVersion===1)return saved;
 const s=saved.session,e=saved.evidence||{},spoken=spokenLessonSet(s.number,s.band);
 const untouched=k=>!e[k]?.submitted&&!Object.keys(e[k]?.examples||{}).length&&!Object.keys(e[k]?.ratings||{}).length;
 const words=untouched('vocabulary'),expressions=untouched('expressions');
 if(!words&&!expressions)return saved;
 return {...saved,session:{...s,spokenCoreVersion:1,curriculum:{...s.curriculum,lessonSet:{...s.curriculum.lessonSet,...(words?{words:spoken.words}:{}),...(expressions?{expressions:spoken.expressions}:{})}}}};
}
