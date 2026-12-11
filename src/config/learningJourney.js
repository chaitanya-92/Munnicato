import {taskResolved} from './journeyFlow.js';
import {styleAssignment,stylePrompt,styleScenario} from './speakingStyle.js';
import {growthSchedule,growthBudget} from './growthJournal.js';
import {telephoneAssignment} from './telephoneConversations.js';
import {TRAINING_VERSION,TRAINING_TASKS,trainingMinutes,trainingAssignment,trainingUnit} from './dailyTraining.js';
import {LEVELS,COMMUNICATION_DRILLS,LISTENING_LESSONS,PLACEMENT_QUESTIONS,JOURNEY_WORDS} from '../data/communicationCurriculum.js';
export const CYCLE_DAYS=84;
export const GOALS=['general','professional','presentation','social'];
export const COMMUNICATION_LEVELS=['beginning','developing','comfortable','refining'];
export const FOCUS=['language','delivery','body','presentation','conversation','listening'];
export const TIME_OPTIONS=[45,60,90];
export const TASKS=['language','listening','articulation','skill','record','review','retry'];
export const PREPARATION_TASKS=TASKS.slice(0,4);
export const tasksForDay=day=>day?.curriculumVersion===TRAINING_VERSION?TRAINING_TASKS:TASKS;
export const nextJourneyTask=day=>tasksForDay(day).find(key=>!taskResolved(day?.progress?.[key]))||null;
export const preparationComplete=day=>(day?.curriculumVersion===TRAINING_VERSION?TRAINING_TASKS.slice(0,7):PREPARATION_TASKS).every(key=>taskResolved(day?.progress?.[key]));
export const bandFor=level=>Math.floor(LEVELS.indexOf(level)/2);
export const publicQuestion=({correct,explanation,...item})=>item;
export const PLACEMENT_LISTENING=LISTENING_LESSONS.filter((x,i)=>i%4<2).map(x=>({...x,id:'placement-'+x.id,skill:'listening'}));
export const placementItems=()=>[...PLACEMENT_QUESTIONS,...PLACEMENT_LISTENING].map(publicQuestion);
export function placementResult(answers){
 if(!answers||typeof answers!=='object'||Array.isArray(answers))return null;
 const valid=q=>Number.isInteger(answers[q.id])&&answers[q.id]>=0&&answers[q.id]<q.options.length;
 const withListening=Object.keys(answers).length===PLACEMENT_QUESTIONS.length+PLACEMENT_LISTENING.length;
 if((!withListening&&Object.keys(answers).length!==PLACEMENT_QUESTIONS.length)||!PLACEMENT_QUESTIONS.every(valid)||(withListening&&!PLACEMENT_LISTENING.every(valid)))return null;
 const bands=[0,1,2].map(b=>{const list=PLACEMENT_QUESTIONS.filter(q=>q.band===b);return {correct:list.filter(q=>answers[q.id]===q.correct).length,total:list.length};});
 // Conservative screening; do not infer spoken proficiency or an exact CEFR level.
 let band=0;if(bands[0].correct>=5&&bands[1].correct>=4)band=1;if(band===1&&bands[1].correct>=5&&bands[2].correct>=4)band=2;
 const listening=withListening?[0,1,2].map(b=>{const list=PLACEMENT_LISTENING.filter(q=>q.band===b);return {correct:list.filter(q=>answers[q.id]===q.correct).length,total:list.length};}):null;
 return {band,level:['A1','B1','C1'][band],range:['A1–A2','B1–B2','C1–C2'][band],bands,listening,scope:withListening?'Provisional written learning band, with separate browser-reference listening results. Speaking ability is not scored.':'Vocabulary, grammar and short reading only. Provisional learning placement; spoken and listening skills are not assessed.'};
}
export function selectedValues(values,legacy,allowed,fallback){
 const source=Array.isArray(values)?values:[legacy];
 const result=[...new Set(source.filter(v=>allowed.includes(v)))];
 return result.length?result:[fallback];
}
export function normalizeProfile(input){
 if(!input||!LEVELS.includes(input.level)||!COMMUNICATION_LEVELS.includes(input.communication)||(!Array.isArray(input.goals)&&!GOALS.includes(input.goal))||!TIME_OPTIONS.includes(input.minutes))return null;
 if(Array.isArray(input.goals)&&(!input.goals.length||input.goals.some(v=>!GOALS.includes(v))))return null;
 if(Array.isArray(input.focuses)&&(!input.focuses.length||input.focuses.some(v=>!FOCUS.includes(v))))return null;
 const goals=selectedValues(input.goals,input.goal,GOALS,'general'),focuses=selectedValues(input.focuses,input.focus,FOCUS,'language');
 return {level:input.level,communication:input.communication,goal:goals[0],goals,minutes:input.minutes,focus:focuses[0],focuses};
}
const weeks=['Self-awareness','Articulation','Language accuracy','Vocal delivery','Natural conversation','Active listening','Thought organization','Storytelling','Body language','Professional presentations','Reasoning and persuasion','Transfer and consolidation'];
export const taskMinutes=minutes=>{
 const core={record:5,review:15,articulation:5,retry:5};
 const study=({45:5,60:10,90:20})[minutes];
 return {...core,language:study,listening:study,skill:study};
};
function pick(items,n){return items.length?items[((n%items.length)+items.length)%items.length]:null;}
const bands=['Beginner','Intermediate','Advanced'];
export function buildDay(profile,number,catalog,previous=null,history=[]){
 const b=bandFor(profile.level),week=Math.floor(((number-1)%CYCLE_DAYS)/7),skillBand=profile.communication==='beginning'?0:profile.communication==='developing'?Math.min(1,b):profile.communication==='comfortable'?1:2;
 const focuses=selectedValues(profile.focuses,profile.focus,FOCUS,'language');
 const goals=selectedValues(profile.goals,profile.goal,GOALS,'general');
 const plannedFocus=focuses[(number-1-Math.floor((number-1)/3))%focuses.length],goal=goals[(number-1)%goals.length];
 const adaptive=number>1&&number%3===0&&FOCUS.includes(previous?.nextFocus)?previous.nextFocus:plannedFocus;
 const isCheckpoint=number%7===0||number%CYCLE_DAYS===0;
 const kinds=['delivery','body','conversation','delivery','conversation','conversation','presentation','presentation','body','presentation','conversation','presentation'];
 const skillForFocus={body:'body',presentation:'presentation',conversation:'conversation',delivery:'delivery'};
 const kind=skillForFocus[adaptive]||(goal==='presentation'||goal==='professional'?'presentation':goal==='social'?'conversation':kinds[week]);
 const skill=pick(COMMUNICATION_DRILLS.filter(x=>x.kind===kind&&x.band===skillBand),number-1)||pick(COMMUNICATION_DRILLS.filter(x=>x.kind===kind),number-1);
 const word=pick(JOURNEY_WORDS.filter(x=>x.band===b),number-1);
 const dueDays=[1,3,7,14,30].map(offset=>history.find(d=>d.number===number-offset)||(previous?.number===number-offset?previous:null)).filter(Boolean);
 const revisionWords=[...new Set(dueDays.map(d=>d.assignments?.word).filter(id=>id&&id!==word.id))].slice(0,3);
 const due=revisionWords[0]||null;
 const grammarPool=catalog.filter(x=>x.type==='grammar'&&x.band===b);
 const oldGrammar=previous?.assignments?.grammar&&previous?.progress?.language?.firstCorrect===false?previous.assignments.grammar:null;
 const grammar=oldGrammar||pick(grammarPool,number-1)?.id;
 const phrase=pick(catalog.filter(x=>x.type==='expression'&&x.band===b),number*7)?.id;
 const topic=pick(catalog.filter(x=>x.type==='topic'&&x.band===b),number-1);
 const listening=pick(LISTENING_LESSONS.filter(x=>x.band===b),number-1);
 const basePrompt=b===0?'Use short sentences. Answer: '+topic.title+' Then describe an example and a reason. Aim for five minutes total, taking pauses as needed.':b===1?topic.title+' Give your main point, a reason, an example and a conclusion.':'Respond to: '+topic.title+' Address an alternative viewpoint and adapt your explanation to a particular audience.';
 const contexts={professional:'Frame your answer as a professional discussion or interview response.',presentation:'Address a small audience with a clear opening and conclusion.',social:'Explain it as you would in a natural conversation.',general:''};
 const speakingPrompt=[basePrompt,contexts[goal],'Apply today’s language and communication practice where it feels natural.'].filter(Boolean).join(' ');
 const minutes=taskMinutes(profile.minutes);
 const target=adaptive==='language'?'language':adaptive==='listening'?'listening':'skill';
 {const donor=target==='language'?'skill':'language',shift=profile.minutes>=60?3:1;minutes[donor]-=shift;minutes[target]+=shift;}
 return {number,week:week+1,cycle:Math.ceil(number/CYCLE_DAYS),theme:weeks[week],checkpoint:isCheckpoint,level:profile.level,bandLabel:bands[b],minutes,focus:adaptive,goal,assignments:{word:word.id,revisionWord:due,revisionWords,grammar,phrase,topic:topic.id,listening:listening.id,skill:skill.id},prompt:speakingPrompt,reviewRecordingId:previous?.progress?.record?.recordingId||null,progress:{},createdAt:new Date().toISOString()};
}
export function buildTrainingDay(profile,number,catalog,previous=null,history=[]){
 const reviewedFocus=FOCUS.includes(previous?.nextFocus)?previous.nextFocus:null;
 const effectiveProfile=reviewedFocus?{...profile,focus:reviewedFocus,focuses:[reviewedFocus]}:profile;
 const day=buildDay(effectiveProfile,number,catalog,previous,history),assignments={...day.assignments,...trainingAssignment(bandFor(profile.level),number,previous)};
 const band=bandFor(profile.level);
 Object.assign(assignments,telephoneAssignment(band,number)||{});
 const topics=catalog.filter(t=>t.type==='topic'&&t.band===band&&t.id!==previous?.assignments?.topic);
 // Deterministic, shuffled-looking topic selection; stable within a saved assignment.
 const topic=topics[(Math.imul(number+17,2654435761)>>>0)%topics.length];
 if(topic)assignments.topic=topic.id;
 const frame=band===0?'Answer in short sentences. Give a reason and example; pauses are welcome.':band===1?'Give your main point, a reason, an example and a conclusion.':'Address an alternative viewpoint and adapt the explanation to your audience.';
 const prompt=topic?topic.title+' '+frame+' Apply today’s learned expressions and delivery technique naturally.':day.prompt;
 const unit=trainingUnit(assignments.unit),minutes=trainingMinutes(profile.minutes);
 const shift=profile.minutes>=60?2:1,target={language:'grammar',listening:'listening',body:'guided',delivery:'guided',presentation:'guided',conversation:'questions'}[day.focus]||'guided';
 if(target!=='grammar'){minutes.grammar-=shift;minutes[target]+=shift;}else{minutes.expressions-=1;minutes.grammar+=1;}
 const style=styleAssignment(profile.style,number,band);
 if(style&&style.traits.includes('conversation')&&!assignments.telephoneIds?.length)assignments.questionScenario=styleScenario(style);
 const growth=growthSchedule(number,{...profile,focus:day.focus,goal:day.goal});
 return {...day,curriculumVersion:TRAINING_VERSION,assignments,minutes:growthBudget(minutes,growth,assignments.telephoneAudio,Boolean(assignments.telephoneIds?.length)),prompt:style?stylePrompt(style):prompt,...(style?{style}:{}),theme:unit.title,reviewRecordingId:null};
}
export function readyToAdvance(day){return tasksForDay(day).every(key=>Boolean(day?.progress?.[key]?.done));}
export const isVideoWithTranscript=r=>Boolean(r&&(r.kind==='video'||r.mime?.startsWith('video/'))&&r.kind!=='audio'&&!r.mime?.startsWith('audio/')&&typeof r.transcript==='string'&&r.transcript.trim()&&Number(r.duration)>=295);
export const dayDate=now=>new Date(now).toISOString().slice(0,10);
