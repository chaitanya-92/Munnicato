import {database} from '../firestore.js';
import {growthSchedule,growthTechnique,growthChallenge,validateGrowthEntry} from '../../src/config/growthJournal.js';

const idPattern=/^(?:daily-[1-9]\d{0,4}|[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12})$/i;
const bad=(message,status=400)=>Object.assign(new Error(message),{status});
const wrap=fn=>async(req,res,next)=>{res.set('Cache-Control','private, no-store');try{await fn(req,res);}catch(e){if([400,404,409].includes(e.status))return res.status(e.status).json({error:e.message});next(e);}};
const refs=req=>{const user=database().collection('users').doc(req.session.user.id);return {entries:user.collection('growthJournal'),settings:user.collection('preferences').doc('growthJournal'),profile:user.collection('preferences').doc('learningJourney'),days:user.collection('journeyDays')};};
const data=s=>s.exists?s.data():null;
const entry=s=>s.exists?{...s.data(),id:s.id}:null;
function checkId(id){if(!idPattern.test(id))throw bad('Invalid journal entry.');}
async function context(r){
 const [pref,p]=await Promise.all([r.settings.get(),r.profile.get()]);
 const personalization=pref.data()?.personalization===true,profile=data(p),number=profile?.currentDay;
 if(!Number.isInteger(number)||number<1)return {personalization,profile:null,assignment:null,current:null};
 const baselineNumber=Math.floor((number-1)/84)*84+1;
 const [daySnap,saved,baselineSnap]=await Promise.all([r.days.doc(String(number)).get(),r.entries.doc('daily-'+number).get(),r.entries.doc('daily-'+baselineNumber).get()]);
 const day=data(daySnap);if(!day)return {personalization,profile,assignment:null,current:null};
 const current=entry(saved);
 let ratings=null;
 if(personalization&&!current){
  const recent=await r.entries.orderBy('updatedAt','desc').limit(60).get();
  ratings=recent.docs.map(x=>x.data().ratings).find(x=>x&&Object.keys(x).length>=3)||null;
 }
 const assignment=current?.assignment||growthSchedule(number,{...profile,level:day.level||profile.level,focus:day.focus||profile.focus,goal:day.goal||profile.goal},ratings);
 return {personalization,profile:{level:profile.level,currentDay:number},assignment:{...assignment,minutes:day.minutes?.growth||0},current,baseline:entry(baselineSnap)};
}
export function registerGrowthJournalRoutes(app,guard,origin){
 const write=(req,res,next)=>req.get('Origin')===origin&&req.get('X-Munnicato-Journey')==='1'?next():res.status(403).json({error:'Invalid journal request origin.'});
 app.get('/api/growth/daily',guard,wrap(async(req,res)=>res.json(await context(refs(req)))));
 app.get('/api/growth/entries',guard,wrap(async(req,res)=>{
  const r=refs(req);let query=r.entries.orderBy('updatedAt','desc');
  if(req.query.cursor){if(typeof req.query.cursor!=='string')throw bad('Invalid cursor.');checkId(req.query.cursor);const cursor=await r.entries.doc(req.query.cursor).get();if(!cursor.exists)throw bad('History changed. Refresh your journal.',409);query=query.startAfter(cursor);}
  const snap=await query.limit(51).get(),docs=snap.docs.slice(0,50);
  res.json({entries:docs.map(entry),nextCursor:snap.docs.length>50?docs.at(-1).id:null});
 }));
 app.put('/api/growth/preferences',guard,write,wrap(async(req,res)=>{
  if(typeof req.body?.personalization!=='boolean')throw bad('Choose whether to personalize journal exercises.');
  const value={personalization:req.body.personalization,updatedAt:new Date().toISOString()};await refs(req).settings.set(value);res.json(value);
 }));
 app.put('/api/growth/entries/:id',guard,write,wrap(async(req,res)=>{
  const r=refs(req),id=req.params.id,input=req.body||{};checkId(id);
  const ref=r.entries.doc(id),daily=id.startsWith('daily-');
  // Context is advisory only; transaction checks the active day before creating a daily entry.
  const ctx=daily?await context(r):null;
  const result=await database().runTransaction(async tx=>{
   const old=entry(await tx.get(ref));
   if(old&&input.expectedUpdatedAt!==old.updatedAt)throw bad('This entry changed in another session. Reload before editing.',409);
   if(!old&&input.expectedUpdatedAt)throw bad('This entry was deleted. Create a new entry instead.',409);
   const kind=old?.kind||(daily?'daily':input.kind);
   if(daily!== (kind==='daily'))throw bad('Invalid journal entry type.');
   let assignment=old?.assignment||null;
   if(daily&&!old){
    const profile=data(await tx.get(r.profile));
    if(!profile||id!=='daily-'+profile.currentDay||!ctx?.assignment)throw bad('Your current training day changed. Open the current reflection.',409);
    assignment=ctx.assignment;
   }
   const techniqueId=kind==='daily'?assignment?.techniqueId:old?.techniqueId||input.techniqueId||null;
   const challengeId=input.challengeId||old?.challengeId||assignment?.challengeId||null;
   if((kind==='daily'||kind==='technique')&&!growthTechnique(techniqueId))throw bad('Unknown technique.');
   if((kind==='challenge'||kind==='daily')&&!growthChallenge(challengeId))throw bad('Unknown challenge.');
   if(kind==='daily'&&growthChallenge(challengeId)?.phase>(assignment.maxPhase??assignment.phase)&&challengeId!==assignment.challengeId)throw bad('Choose an activity at or below the suggested difficulty.');
   if(kind==='challenge'&&old&&challengeId!==old.challengeId)throw bad('Create a separate entry for a different challenge.');
   const value=validateGrowthEntry(input,kind,techniqueId,assignment?.checks||[]);
   if(!value)throw bad('Add a response, valid self-rating or challenge status. Each response is limited to 1,500 characters.');
   const now=new Date().toISOString();
   const doc={kind,techniqueId,challengeId:kind==='daily'||kind==='challenge'?challengeId:null,assignment, ...value,createdAt:old?.createdAt||now,updatedAt:now};
   tx.set(ref,doc);return {...doc,id};
  });res.json({entry:result});
 }));
 app.delete('/api/growth/entries/:id',guard,write,wrap(async(req,res)=>{
  const id=req.params.id;checkId(id);const ref=refs(req).entries.doc(id);
  await database().runTransaction(async tx=>{const old=entry(await tx.get(ref));if(!old)return;if(req.body?.expectedUpdatedAt!==old.updatedAt)throw bad('Entry changed. Reload before deleting.',409);tx.delete(ref);});
  res.json({deleted:true});
 }));
}
