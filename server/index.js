import 'dotenv/config';
import express from 'express';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import {Pool} from 'pg';
import multer from 'multer';
import {google} from 'googleapis';
import OpenAI,{toFile} from 'openai';
import {Readable} from 'node:stream';
import crypto from 'node:crypto';
import {existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {MODES,metrics,safeReport} from './coach.js';

const app=express(),port=+(process.env.PORT||3000),base=(process.env.BASE_URL||'http://localhost:3000').replace(/\/$/,'');
const prod=process.env.NODE_ENV==='production';
if(prod&&(!process.env.DATABASE_URL||!process.env.SESSION_SECRET||process.env.SESSION_SECRET.length<32))throw Error('Production needs DATABASE_URL and a 32+ character SESSION_SECRET');
const db=process.env.DATABASE_URL?new Pool({connectionString:process.env.DATABASE_URL}):null;
if(db)await db.query('CREATE TABLE IF NOT EXISTS recordings(id UUID PRIMARY KEY,user_id TEXT NOT NULL,title TEXT,mode TEXT,prompt TEXT,duration INT,mime TEXT,drive_file_id TEXT,created_at TIMESTAMPTZ DEFAULT now(),transcript TEXT,analysis JSONB,metrics JSONB,analysis_error TEXT)');
const memory=new Map();
app.disable('x-powered-by');app.set('trust proxy',1);app.use(express.json({limit:'128kb'}));
const Store=connectPgSimple(session);
app.use(session({name:'munnicato.sid',secret:process.env.SESSION_SECRET||'dev-only-session-key-munnicato',resave:false,saveUninitialized:false,store:db?new Store({pool:db,createTableIfMissing:true}):undefined,cookie:{httpOnly:true,sameSite:'lax',secure:prod,maxAge:604800000}}));
const configured=()=>!!(process.env.GOOGLE_CLIENT_ID&&process.env.GOOGLE_CLIENT_SECRET);
const oauth=()=>new google.auth.OAuth2(process.env.GOOGLE_CLIENT_ID,process.env.GOOGLE_CLIENT_SECRET,base+'/auth/google/callback');
const client=req=>{const c=oauth();c.setCredentials(req.session.tokens);c.on('tokens',x=>{req.session.tokens={...req.session.tokens,...x};req.session.save(()=>{})});return c};
const guard=(req,res,next)=>req.session.user&&req.session.tokens?next():res.status(401).json({error:'Connect Google Drive first'});
const out=r=>({id:r.id,title:r.title,mode:r.mode,prompt:r.prompt,duration:r.duration,createdAt:r.created_at||r.createdAt,mime:r.mime,driveUrl:'https://drive.google.com/file/d/'+(r.drive_file_id||r.driveFileId)+'/view',analysis:r.analysis,transcript:r.transcript,metrics:r.metrics,analysisError:r.analysis_error||r.analysisError});
async function records(uid){return db?(await db.query('SELECT * FROM recordings WHERE user_id=$1 ORDER BY created_at DESC LIMIT 500',[uid])).rows:[...memory.values()].filter(x=>x.userId===uid).sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt))}
async function record(uid,id){if(!/^[0-9a-f-]{36}$/i.test(id))return null;const r=db?(await db.query('SELECT * FROM recordings WHERE id=$1 AND user_id=$2',[id,uid])).rows[0]:memory.get(id);return r&&(r.user_id||r.userId)===uid?r:null}
async function folder(drive,name,parent){const query="name = '"+name+"' and mimeType = 'application/vnd.google-apps.folder' and trashed = false"+(parent?" and '"+parent+"' in parents":'');const f=await drive.files.list({q:query,fields:'files(id)',pageSize:100});if(f.data.files?.length)return f.data.files[0].id;return(await drive.files.create({requestBody:{name,mimeType:'application/vnd.google-apps.folder',...(parent?{parents:[parent]}:{})},fields:'id'})).data.id}
app.get('/api/status',(req,res)=>res.json({connected:!!req.session.user,user:req.session.user||null,oauthConfigured:configured(),aiConfigured:!!process.env.OPENAI_API_KEY,persistent:!!db,modes:MODES}));
app.get('/auth/google',(req,res)=>{if(!configured())return res.status(503).send('Configure Google OAuth first');req.session.oauthState=crypto.randomBytes(24).toString('hex');req.session.save(()=>res.redirect(oauth().generateAuthUrl({access_type:'offline',prompt:'consent',scope:['openid','email','profile','https://www.googleapis.com/auth/drive.file'],state:req.session.oauthState})))});
app.get('/auth/google/callback',async(req,res)=>{try{if(!req.query.state||req.query.state!==req.session.oauthState)return res.sendStatus(403);const c=oauth(),{tokens}=await c.getToken(String(req.query.code||''));c.setCredentials(tokens);const info=(await google.oauth2({version:'v2',auth:c}).userinfo.get()).data;req.session.regenerate(err=>{if(err)return res.sendStatus(500);req.session.tokens=tokens;req.session.user={id:String(info.id),name:info.given_name||info.name||'Speaker',email:info.email,picture:info.picture};req.session.save(()=>res.redirect('/'))})}catch(e){console.error(e.message);res.redirect('/?error=login_failed')}});
app.post('/api/logout',(req,res)=>req.session.destroy(()=>{res.clearCookie('munnicato.sid');res.json({ok:true})}));
app.get('/api/recordings',guard,async(req,res,next)=>{try{res.json((await records(req.session.user.id)).map(out))}catch(e){next(e)}});
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:125*1024*1024,files:2}});
app.post('/api/recordings',guard,upload.fields([{name:'video',maxCount:1},{name:'audio',maxCount:1}]),async(req,res,next)=>{let drive,fileId;try{
const video=req.files?.video?.[0],audio=req.files?.audio?.[0];if(!video||!video.mimetype.startsWith('video/'))return res.status(400).json({error:'Missing video'});
const mode=String(req.body.mode||'free');if(!MODES.some(m=>m.id===mode))return res.status(400).json({error:'Invalid mode'});
const title=String(req.body.title||'Practice').slice(0,80),prompt=String(req.body.prompt||'').slice(0,1000),duration=Math.max(1,Math.min(1800,Number(req.body.duration)||300)),id=crypto.randomUUID();
drive=google.drive({version:'v3',auth:client(req)});
const root=await folder(drive,'Munnicato'),sub=await folder(drive,'Recordings',root);
fileId=(await drive.files.create({requestBody:{name:new Date().toISOString().replace(/[:.]/g,'-')+'_'+id+'.'+(video.mimetype.includes('mp4')?'mp4':'webm'),parents:[sub]},media:{mimeType:video.mimetype,body:Readable.from(video.buffer)},fields:'id'},{timeout:180000})).data.id;
const r={id,userId:req.session.user.id,title,mode,prompt,duration,mime:video.mimetype,driveFileId:fileId,createdAt:new Date().toISOString(),transcript:null,analysis:null,metrics:null,analysisError:null};
if(process.env.OPENAI_API_KEY&&audio&&req.body.aiConsent==='true'){try{const ai=new OpenAI({apiKey:process.env.OPENAI_API_KEY,timeout:90000});const ext=audio.mimetype.includes('mp4')?'m4a':'webm';const text=(await ai.audio.transcriptions.create({model:process.env.OPENAI_TRANSCRIPTION_MODEL||'whisper-1',file:await toFile(audio.buffer,'audio.'+ext,{type:audio.mimetype})})).text||'';r.transcript=text;r.metrics=metrics(text,duration);if(text.trim()){const response=await ai.chat.completions.create({model:process.env.OPENAI_EVALUATION_MODEL||'gpt-4o-mini',response_format:{type:'json_object'},messages:[{role:'system',content:'You are a thoughtful communication coach. Evaluate TEXT only, never claim to assess voice, pronunciation, confidence, emotions, posture or face. Subjective scores, not validated measures. Return JSON: summary, clarity, structure, grammar, vocabulary, relevance (0-100), strengths (array), improvements (array), nextExercise, corrections (array {original,better,why}). Use only transcript evidence.'},{role:'user',content:'Prompt: '+prompt+'\nTranscript: '+text.slice(0,25000)}]});r.analysis=safeReport(JSON.parse(response.choices[0].message.content||'{}'))}}catch(e){console.error('AI:',e.message);r.analysisError='Video saved; AI feedback unavailable.'}}
else r.analysisError=req.body.aiConsent==='true'?'Video saved; AI feedback not configured or audio unavailable.':'Video saved without AI analysis, as requested.';
if(db)await db.query('INSERT INTO recordings(id,user_id,title,mode,prompt,duration,mime,drive_file_id,transcript,analysis,metrics,analysis_error) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)',[id,r.userId,title,mode,prompt,duration,r.mime,fileId,r.transcript,JSON.stringify(r.analysis),JSON.stringify(r.metrics),r.analysisError]);
else memory.set(id,r);res.status(201).json(out(r));
}catch(e){if(drive&&fileId)await drive.files.delete({fileId}).catch(()=>{});next(e)}});
app.get('/api/recordings/:id/video',guard,async(req,res,next)=>{try{const r=await record(req.session.user.id,req.params.id);if(!r)return res.sendStatus(404);const drive=google.drive({version:'v3',auth:client(req)});const response=await drive.files.get({fileId:r.drive_file_id||r.driveFileId,alt:'media'},{responseType:'stream',headers:req.headers.range?{Range:req.headers.range}:{}});res.status(response.status===206?206:200);res.set('Content-Type',r.mime||'video/webm');res.set('Cache-Control','private,no-store');for(const key of ['content-length','content-range','accept-ranges'])if(response.headers[key])res.set(key,response.headers[key]);response.data.on('error',next).pipe(res)}catch(e){next(e)}});
app.delete('/api/recordings/:id',guard,async(req,res,next)=>{try{const r=await record(req.session.user.id,req.params.id);if(!r)return res.sendStatus(404);const drive=google.drive({version:'v3',auth:client(req)});try{await drive.files.delete({fileId:r.drive_file_id||r.driveFileId})}catch(e){if(e.code!==404)throw e}if(db)await db.query('DELETE FROM recordings WHERE id=$1',[r.id]);else memory.delete(r.id);res.json({ok:true})}catch(e){next(e)}});
app.get('/api/health',(req,res)=>res.json({ok:true,persistent:!!db}));
const dist=resolve('dist');if(existsSync(dist)){app.use(express.static(dist));app.get('*',(req,res,next)=>req.path.startsWith('/api/')||req.path.startsWith('/auth/')?next():res.sendFile(resolve(dist,'index.html')))}
app.use((err,req,res,next)=>{console.error(err.message);if(res.headersSent)return next(err);res.status(err instanceof multer.MulterError?413:500).json({error:'Operation failed; retry or check server configuration.'})});
app.listen(port,()=>console.log('Munnicato running on '+base));