import { registerAdminFeedbackRoutes } from './feedback.js';
import { database } from '../firestore.js';
import { accounts } from '../account-directory.js';
import { limitRecordingUpload } from '../upload-limits.js';
import { evaluateStoredTranscript } from '../transcription.js';
import { publicProviderNames } from '../ai-provider.js';
import { adminEmails,isAdmin,recentAdminAuth,canManageAccount,validAccountId,serializeAccount } from '../admin-policy.js';
const audit=()=>database().collection('adminAudit');
const count=async query=>(await query.count().get()).data().count;
const ago=(now,ms)=>new Date(now-ms).toISOString();
const PAGE=40;
function actor(req){return req.session.user.id;}
function log(req,event,targetId=null){return audit().add({actorId:actor(req),event,targetId,at:new Date().toISOString()});}
export function registerAdminRoutes(app,guard,origin){
  const owner=(req,res,next)=>{
    if(!isAdmin(req.session.user))return res.status(403).json({error:'Administrator access required.'});
    if(!recentAdminAuth(req.session))return res.status(403).json({code:'ADMIN_REAUTH',error:'Sign in again with your administrator Google account to continue.'});
    if(!['GET','HEAD'].includes(req.method)&&(req.get('Origin')!==origin||req.get('X-Munnicato-Admin')!=='1'))return res.status(403).json({error:'Invalid admin request origin.'});
    next();
  };
  registerAdminFeedbackRoutes(app,guard,owner);
  app.post('/api/admin/check-coaching',guard,owner,limitRecordingUpload,async(req,res,next)=>{
    try{
      const result=await evaluateStoredTranscript({transcript:'I want to explain three steps clearly. First, prepare. Next, practice. Finally, review the result.',topic:'Synthetic service check'});
      await log(req,'coaching_service_check');
      res.set('Cache-Control','no-store').json({ok:result.analysisStatus==='complete',providers:publicProviderNames(),model:result.analysisModel||null,error:result.analysisError||null});
    }catch(error){next(error);}
  });
  app.get('/api/admin/overview',guard,owner,async(req,res,next)=>{
    try{
      const now=Date.now(),directory=accounts();
      const [total,active15m,active24h,active7d,active30d,new7d,suspended,recordings]=await Promise.all([
        count(directory),count(directory.where('lastSeenAt','>=',ago(now,15*60000))),
        count(directory.where('lastSeenAt','>=',ago(now,86400000))),count(directory.where('lastSeenAt','>=',ago(now,7*86400000))),
        count(directory.where('lastSeenAt','>=',ago(now,30*86400000))),count(directory.where('firstSeenAt','>=',ago(now,7*86400000))),
        count(directory.where('suspended','==',true)),count(database().collectionGroup('recordings')).catch(()=>null),
      ]);
      await log(req,'overview_read');
      res.json({total,active15m,active24h,active7d,active30d,new7d,suspended,recordings,asOf:new Date(now).toISOString()});
    }catch(error){next(error);}
  });
  app.post('/api/admin/users/search',guard,owner,async(req,res,next)=>{
    try{
      const email=typeof req.body?.email==='string'?req.body.email.trim().toLowerCase():'';
      const cursor=req.body?.cursor??undefined;
      if(email&&(email.length>254||!email.includes('@')))return res.status(400).json({error:'Enter an exact email address.'});
      if(cursor!==undefined&&!validAccountId(cursor))return res.status(400).json({error:'Invalid page cursor.'});
      let query=accounts().orderBy('lastSeenAt','desc');
      if(email)query=accounts().where('email','==',email);
      else if(cursor){const snap=await accounts().doc(cursor).get();if(!snap.exists)return res.status(400).json({error:'Refresh the user list.'});query=query.startAfter(snap);}
      const snap=await query.limit(PAGE+1).get(),docs=snap.docs.slice(0,PAGE);
      await log(req,'users_read');
      res.json({users:docs.map(doc=>({...serializeAccount(doc.id,doc.data()),manageable:canManageAccount(req.session.user,{id:doc.id,email:doc.data().email})})),nextCursor:!email&&snap.docs.length>PAGE?docs.at(-1).id:null});
    }catch(error){next(error);}
  });
  app.get('/api/admin/users/:id/usage',guard,owner,async(req,res,next)=>{
    if(!validAccountId(req.params.id))return res.status(400).json({error:'Invalid account.'});
    try{
      const user=database().collection('users').doc(req.params.id);
      if(!(await accounts().doc(req.params.id).get()).exists)return res.status(404).json({error:'Account not found.'});
      const [recordings,learningDays,academyItems]=await Promise.all([count(user.collection('recordings')),count(user.collection('dailyPractice')),count(user.collection('questionProgress'))]);
      await log(req,'usage_read',req.params.id);
      res.json({recordings,learningDays,academyItems});
    }catch(error){next(error);}
  });
  app.patch('/api/admin/users/:id/access',guard,owner,async(req,res,next)=>{
    const id=req.params.id,{suspended,reason}=req.body||{};
    if(!validAccountId(id)||typeof suspended!=='boolean'||typeof reason!=='string'||reason.trim().length<8||reason.length>200)return res.status(400).json({error:'Provide a valid account, action and reason (8–200 characters).'});
    try{
      const ref=accounts().doc(id),entry=audit().doc(),now=Date.now();
      const result=await database().runTransaction(async tx=>{
        const snap=await tx.get(ref);
        if(!snap.exists)return 404;
        if(!canManageAccount(req.session.user,{id,email:snap.data().email},adminEmails()))return 403;
        if(snap.data().suspended===suspended)return 409;
        tx.update(ref,{suspended,revokedBefore:now,accessChangedAt:new Date(now).toISOString()});
        tx.create(entry,{actorId:actor(req),targetId:id,event:suspended?'account_suspended':'account_restored',reason:reason.trim(),at:new Date(now).toISOString()});
        return 200;
      });
      if(result!==200)return res.status(result).json({error:result===403?'Administrator accounts cannot be changed here.':result===404?'Account not found.':'Account status already changed. Refresh and try again.'});
      res.json({ok:true});
    }catch(error){next(error);}
  });
  app.get('/api/admin/audit',guard,owner,async(req,res,next)=>{
    try{
      const snap=await audit().orderBy('at','desc').limit(50).get();
      res.json({entries:snap.docs.map(doc=>{const d=doc.data();return {id:doc.id,actorId:d.actorId,targetId:d.targetId,event:d.event,reason:d.reason||null,at:d.at};})});
    }catch(error){next(error);}
  });
}
