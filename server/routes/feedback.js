import {createHash} from 'node:crypto';
import {database} from '../firestore.js';
import {validateFeedback,validFeedbackStatus} from '../../src/config/feedback.js';
const collection=()=>database().collection('productFeedback');
const userRef=uid=>database().collection('users').doc(uid);
const idPattern=/^[a-f0-9]{64}$/;
const publicEntry=(id,d)=>({id,category:d.category,area:d.area,title:d.title,message:d.message,rating:d.rating??null,status:d.status,createdAt:d.createdAt,updatedAt:d.updatedAt});
const adminEntry=(id,d)=>({...publicEntry(id,d),email:d.email});
export function registerFeedbackRoutes(app,guard,origin){
 app.get('/api/feedback',guard,async(req,res,next)=>{
  try{
   const uid=req.session.user.id;
   const pointers=await userRef(uid).collection('feedbackRefs').orderBy('createdAt','desc').limit(20).get();
   const refs=pointers.docs.map(doc=>collection().doc(doc.id));
   const docs=refs.length?await database().getAll(...refs):[];
   res.set('Cache-Control','private,no-store').json({entries:docs.filter(doc=>doc.exists&&doc.data().userId===uid).map(doc=>publicEntry(doc.id,doc.data()))});
  }catch(error){next(error);}
 });
 app.post('/api/feedback',guard,async(req,res,next)=>{
  if(req.get('Origin')!==origin||req.get('X-Munnicato-Feedback')!=='1')return res.status(403).json({error:'Invalid feedback request origin.'});
  const input=validateFeedback(req.body);
  if(!input)return res.status(400).json({error:'Choose a category and area, enter a title (3–100 characters) and feedback (10–2,000 characters).'});
  try{
   const user=req.session.user,uid=user.id;
   const id=createHash('sha256').update(uid+':'+input.requestId).digest('hex');
   const ref=collection().doc(id),pointer=userRef(uid).collection('feedbackRefs').doc(id),limit=userRef(uid).collection('preferences').doc('feedbackRate');
   const now=new Date().toISOString(),day=now.slice(0,10);
   const result=await database().runTransaction(async tx=>{
    const existing=await tx.get(ref);
    if(existing.exists){if(existing.data().userId!==uid)throw Error('Feedback ownership mismatch');return publicEntry(id,existing.data());}
    const quota=await tx.get(limit),previous=quota.data(),count=previous?.day===day?Number(previous.count)||0:0;
    if(count>=5)return null;
    const {requestId,...content}=input;
    const entry={...content,userId:uid,email:String(user.email||'').slice(0,254),status:'new',createdAt:now,updatedAt:now};
    tx.create(ref,entry);tx.create(pointer,{createdAt:now});tx.set(limit,{day,count:count+1});
    return publicEntry(id,entry);
   });
   if(!result)return res.status(429).json({error:'Daily feedback limit reached (5 submissions). Please try again tomorrow.'});
   res.status(201).set('Cache-Control','private,no-store').json({entry:result});
  }catch(error){next(error);}
 });
}
export function registerAdminFeedbackRoutes(app,guard,owner){
 app.get('/api/admin/feedback',guard,owner,async(req,res,next)=>{
  try{
   let query=collection().orderBy('createdAt','desc');
   if(req.query.cursor!==undefined){
    if(typeof req.query.cursor!=='string'||!idPattern.test(req.query.cursor))return res.status(400).json({error:'Invalid feedback cursor.'});
    const cursor=await collection().doc(req.query.cursor).get();
    if(!cursor.exists)return res.status(400).json({error:'Refresh the feedback inbox.'});
    query=query.startAfter(cursor);
   }
   const snap=await query.limit(26).get(),docs=snap.docs.slice(0,25);
   await database().collection('adminAudit').add({actorId:req.session.user.id,event:'feedback_read',targetId:null,at:new Date().toISOString()});
   res.set('Cache-Control','private,no-store').json({entries:docs.map(doc=>adminEntry(doc.id,doc.data())),nextCursor:snap.docs.length>25?docs.at(-1).id:null});
  }catch(error){next(error);}
 });
 app.patch('/api/admin/feedback/:id',guard,owner,async(req,res,next)=>{
  const {id}=req.params,{status}=req.body||{};
  if(!idPattern.test(id)||!validFeedbackStatus(status))return res.status(400).json({error:'Invalid feedback or status.'});
  try{
   const ref=collection().doc(id),audit=database().collection('adminAudit').doc(),now=new Date().toISOString();
   const result=await database().runTransaction(async tx=>{
    const snap=await tx.get(ref);if(!snap.exists)return null;
    const data=snap.data();if(data.status===status)return adminEntry(id,data);
    tx.update(ref,{status,updatedAt:now});tx.create(audit,{actorId:req.session.user.id,event:'feedback_status_changed',targetId:id,reason:data.status+' → '+status,at:now});
    return adminEntry(id,{...data,status,updatedAt:now});
   });
   if(!result)return res.status(404).json({error:'Feedback not found.'});
   res.set('Cache-Control','private,no-store').json({entry:result});
  }catch(error){next(error);}
 });
}
