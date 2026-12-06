import {readState,writeState} from './storage.js';
import {BUILTIN_QUESTIONS,QUESTION_TYPES} from '../../../src/config/questionAcademy.js';
import {gradeVerifiedQuestion} from '../../../server/question-grading.js';
const blank=()=>({questions:[],progress:{},attempts:{}});
const clean=(x,max)=>String(x??'').trim().slice(0,max);
export async function dailyLearningApi(path,method,body){
 const match=/^\/api\/daily-learning\/(\d{4}-\d{2}-\d{2})(\/academy-queue)?$/.exec(path);
 if(!match)throw Error('Unsupported local learning request.');
 const date=match[1],key='daily-learning:'+date;
 const current=(await readState(key))||{date,practicedWords:[],questionPracticed:false};
 if(method==='GET'&&!match[2])return current;
 if(method==='PUT'&&!match[2]){
   const next={...current,date,practicedWords:Array.isArray(body.practicedWords)?body.practicedWords.filter(x=>typeof x==='string').slice(0,100):current.practicedWords,questionPracticed:typeof body.questionPracticed==='boolean'?body.questionPracticed:current.questionPracticed};
   await writeState(key,next);return next;
 }
 if(method==='POST'&&match[2]){
   const ids=current.academyQuestionIds||[...new Set((Array.isArray(body.questionIds)?body.questionIds:[]).filter(x=>typeof x==='string'))].slice(0,6);
   await writeState(key,{...current,academyQuestionIds:ids});return {questionIds:ids};
 }
 throw Error('Unsupported local learning action.');
}
export async function questionApi(path,method,body){
 const state=(await readState('questions'))||blank();
 if(path==='/api/question-academy'&&method==='GET')return {questions:state.questions,progress:state.progress};
 if(path==='/api/question-academy/import'&&method==='POST'){
   if(!Array.isArray(body.questions)||body.questions.length<1||body.questions.length>35)throw Error('Import 1–35 questions.');
   const added=[];let duplicates=0;
   for(const row of body.questions){
     const text=clean(row?.text,650);if(text.length<9)throw Error('Question text is too short.');
     const type=QUESTION_TYPES.includes(row.type)?row.type:'communication';
     if([...state.questions,...added].some(q=>q.type===type&&q.text.toLowerCase()===text.toLowerCase())){duplicates++;continue;}
     const options=Array.isArray(row.options)?[...new Set(row.options.map(x=>clean(x,180)).filter(Boolean))].slice(0,6):[];
     if(type==='multiple-choice'&&options.length<2)throw Error('Multiple choice requires two options.');
     added.push({id:'import-'+crypto.randomUUID(),text,type,title:clean(row.title,110)||text.slice(0,90),topic:clean(row.topic,95)||'Imported questions',category:clean(row.category,65)||'Communication',difficulty:['Foundation','Intermediate','Advanced'].includes(row.difficulty)?row.difficulty:'Foundation',source:clean(row.source,90)||'Manual import',sourceType:'import',options,answerKey:clean(row.answerKey,180)||null,keyVerified:false,verificationSource:null,explanation:clean(row.explanation,1200)||null,collections:['Question Library']});
   }
   state.questions.push(...added);await writeState('questions',state);return {questions:added,inserted:added.length,duplicates};
 }
 const match=/^\/api\/question-academy\/([^/]+)(\/attempts)?$/.exec(path);
 if(!match)throw Error('Unsupported question action.');
 const id=decodeURIComponent(match[1]),question=[...BUILTIN_QUESTIONS,...state.questions].find(x=>x.id===id);
 if(!question)throw Error('Question not found.');
 const old=state.progress[id]||{};
 if(method==='GET'&&match[2])return state.attempts[id]||[];
 if(method==='PATCH'&&!match[2]){
   const next={...old};if(typeof body.bookmarked==='boolean')next.bookmarked=body.bookmarked;if(typeof body.draft==='string')next.draft=body.draft.slice(0,2500);
   state.progress[id]=next;await writeState('questions',state);return next;
 }
 if(method==='POST'&&match[2]){
   const response=clean(body.response,2500);if(!response)throw Error('Enter a response.');
   const createdAt=new Date().toISOString(),grade=gradeVerifiedQuestion(question,response);
   const attempt={id:crypto.randomUUID(),questionId:id,response,createdAt,...grade};
   const progress={...old,completed:true,attemptCount:(old.attemptCount||0)+1,lastAttemptAt:createdAt,lastResponse:response,draft:response,lastCorrectness:grade.correctness};
   state.progress[id]=progress;state.attempts[id]=[attempt,...(state.attempts[id]||[])];
   await writeState('questions',state);return {attempt,progress};
 }
 throw Error('Unsupported question action.');
}
