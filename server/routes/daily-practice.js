import { database, firestoreLearning } from '../firestore.js';
import {applyTrainingStage,normalizeTrainingStages,stageMinutes} from '../../src/config/speechTraining.js';
import { validExpressionId } from '../../src/config/conversationToolkit.js';
import { gradeGrammar,normalizeGrammarAnswers } from '../../src/config/grammar.js';
import { GOAL_LIMITS, normalizeGoals,normalizeSkippedGoals,toggleSkippedGoal } from '../../src/config/dailyPractice.js';
const validDate=date=>/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date+'T12:00:00Z'))&&new Date(date+'T12:00:00Z').toISOString().startsWith(date);
const empty=()=>({questions:[],words:[],phrases:[],mouthMinutes:0,grammarAnswers:{},trainingStages:[]});
function readProgress(data={}) {
  return {...empty(),...Object.fromEntries(['questions','words','phrases'].map(k=>[k,Array.isArray(data[k])?data[k].filter(v=>typeof v==='string'):[]])),mouthMinutes:Math.max(0,Math.min(120,Number(data.mouthMinutes)||0)),grammarAnswers:normalizeGrammarAnswers(data.grammarAnswers),trainingStages:normalizeTrainingStages(data.trainingStages),skippedGoals:normalizeSkippedGoals(data.skippedGoals)};
}
export function registerDailyPracticeRoutes(app,guard){
  const refs=(req)=>{const user=database().collection('users').doc(req.session.user.id);return {goals:user.collection('preferences').doc('dailyPractice'),day:user.collection('dailyPractice').doc(req.params.date)};};
  app.get('/api/daily-practice/:date',guard,async(req,res,next)=>{
    if(!validDate(req.params.date))return res.status(400).json({error:'Invalid practice date'});
    try{
      const {goals,day}=refs(req);
      const [g,d,old]=await Promise.all([goals.get(),day.get(),firestoreLearning.get(req.session.user.id,req.params.date)]);
      const progress=readProgress(d.data());
      progress.words=Array.isArray(old.practicedWords)?[...new Set(old.practicedWords)]:progress.words;
      res.set('Cache-Control','private,no-store').json({goals:normalizeGoals(g.data()),progress});
    }catch(error){next(error);}
  });
  app.put('/api/daily-practice/:date/goals',guard,async(req,res,next)=>{
    if(!validDate(req.params.date))return res.status(400).json({error:'Invalid practice date'});
    const input=req.body;
    if(!input||Object.keys(GOAL_LIMITS).filter(k=>k!=='grammar'||input.grammar!==undefined).some(k=>!Number.isInteger(input[k])||input[k]<GOAL_LIMITS[k][0]||input[k]>GOAL_LIMITS[k][1]))return res.status(400).json({error:'Choose a target within the allowed range.'});
    try{const goals=normalizeGoals(input);await refs(req).goals.set(goals);res.json({goals});}catch(error){next(error);}
  });
  app.patch('/api/daily-practice/:date',guard,async(req,res,next)=>{
    if(!validDate(req.params.date))return res.status(400).json({error:'Invalid practice date'});
    const {kind,id,done,minutes,answer,skip}=req.body||{};
    const validSkip=kind==='goal-status'&&Object.hasOwn(GOAL_LIMITS,id)&&typeof skip==='boolean';
    const grade=kind==='grammar'?gradeGrammar(id,answer):null;
    const validMark=['questions','words','phrases'].includes(kind)&&typeof id==='string'&&/^[a-z0-9][a-z0-9'-]{0,39}$/.test(id)&&typeof done==='boolean'&&(kind!=='phrases'||validExpressionId(id));
    const validMouth=kind==='mouth'&&Number.isInteger(minutes)&&minutes>=0&&minutes<=120;
    const validTraining=kind==='pronunciation-stage'&&stageMinutes(id)>0;
    if(!validMark&&!validMouth&&!grade&&!validTraining&&!validSkip)return res.status(400).json({error:'Invalid practice update'});
    try{
      const {day}=refs(req);
      const learning=database().collection('users').doc(req.session.user.id).collection('dailyLearning').doc(req.params.date);
      const progress=await database().runTransaction(async tx=>{
        const snap=await tx.get(day);
        const legacy=kind==='words'?await tx.get(learning):null;
        const value=readProgress(snap.data());
        if(validSkip)value.skippedGoals=toggleSkippedGoal(value.skippedGoals,id,skip);
        else if(validMouth){value.mouthMinutes=minutes;if(minutes===0)value.trainingStages=[];}
        else if(validTraining)Object.assign(value,applyTrainingStage(value,id));
        else if(grade){if(!value.grammarAnswers[id])value.grammarAnswers[id]=grade;}
        else{
          if(kind==='words'&&Array.isArray(legacy.data()?.practicedWords))value.words=[...new Set(legacy.data().practicedWords)];
          const set=new Set(value[kind]);
          if(done)set.add(id);else set.delete(id);
          if(set.size>200)throw Object.assign(new Error('Daily practice limit reached.'),{status:400});
          value[kind]=[...set];
        }
        tx.set(day,{...value,date:req.params.date,updatedAt:new Date().toISOString()},{merge:true});
        if(kind==='words')tx.set(learning,{date:req.params.date,practicedWords:value.words,questionPracticed:legacy.data()?.questionPracticed===true},{merge:true});
        return value;
      });
      res.set('Cache-Control','private,no-store').json({progress});
    }catch(error){if(error.status===400)return res.status(400).json({error:error.message});next(error);}
  });
}
