const apiBase="https://qslbxevjyenlvoxsykma.supabase.co",clientKey="sb_publishable_N3mTpQIi7IbZbl_RwLN6WA_FC235Nrx"

const edition=typeof window!=='undefined'&&window.catosEdition||'Catos Web'
let syncHandle,syncVersion=0
function restoreAir(data){
 const fresh={logs:[],reports:[],attempt:null,best:{},source:{}}
 if(!data)return fresh
 const valid=id=>typeof id==='string'&&(Object.hasOwn(questions,id)||Object.hasOwn(puzzles,id))
 const nat=x=>Number.isSafeInteger(x)&&x>=0
 if(!Array.isArray(data.reports)||!Array.isArray(data.logs)||data.reports.length>120||data.logs.length>5000)throw Error()
 for(const l of data.logs)if(!valid(l.id)||!nat(l.ms)||!nat(l.at)||typeof l.date!=='string')throw Error()
 for(const r of data.reports){
  if(!Array.isArray(r.ids)||!r.ids.every(id=>valid(id)&&questions[id])||!r.ids.length||r.ids.length>150||typeof r.id!=='string'||!/^test-\d+$/.test(r.id)||!nat(r.elapsed)||!nat(r.hits)||!nat(r.at)||!nat(r.score)||typeof r.title!=='string'||typeof r.day!=='string')throw Error()
  if(![r.answers,r.guesses,r.flags,r.times].every(o=>o&&typeof o==='object')||!Object.values(r.times).every(nat)||!Object.values(r.answers).every(i=>nat(i)&&i<5))throw Error()
  if(r.paper!=null&&(!nat(r.paper)||r.paper>=8)||r.challenge!=null&&(!nat(r.challenge)||r.challenge>=20))throw Error()
  if(r.challenge!=null)fresh.best[r.challenge]=Math.max(fresh.best[r.challenge]||0,r.score)
 }
 fresh.logs=data.logs;fresh.reports=data.reports;return fresh
}
function getDevice(){
 let id=localStorage.getItem('catos-device')
 if(!id){id=crypto.randomUUID();localStorage.setItem('catos-device',id)}
 return id
}
async function callService(path,method='GET',json=null,token=null,pref=''){
 const headers={apikey:clientKey,'Content-Type':'application/json'}
 if(token)headers.Authorization='Bearer '+token
 if(pref)headers.Prefer=pref
 const response=await fetch(apiBase+path,{headers,method,body:json==null?undefined:JSON.stringify(json),signal:AbortSignal.timeout(18000),referrerPolicy:'no-referrer'})
 const txt=await response.text()
 if(!response.ok)throw Error('Request failed '+response.status)
 return txt?JSON.parse(txt):null
}
function syncRedraw(){
 if(page==='air'&&airTab==='Sync'&&!modal.open)render()
}
function saveAuth(s){
 syncUser={id:s.user.id,access:s.access_token,refresh:s.refresh_token,expires:Date.now()+1000*s.expires_in}
 try{sessionStorage.setItem('air-account',JSON.stringify(syncUser))}catch{}
}
async function connectAccount(signup=false){
 if(syncBusy)return
 const email=$('#airEmail')?.value.trim(),password=$('#airPass')?.value
 if(!email||!password||!$('#airEmail').checkValidity())return notify('Enter your account email and password.')
 $('#airPass').value=''
 syncBusy=true;syncInfo='Connecting…';syncRedraw()
 try{
   const result=await callService(signup?'/auth/v1/signup':'/auth/v1/token?grant_type=password','POST',{email,password})
   if(!result.access_token){syncInfo='Check your email to confirm the account, then sign in here.';return}
   saveAuth(result)
 }catch{syncInfo=signup?'Could not create an account. Check your details and connection.':'Sign-in failed. Check your PrepAtlas email, password and connection.'}
 finally{syncBusy=false;syncRedraw()}
 if(syncUser)syncNow(true)
}
function disconnectAccount(){
 const token=syncUser?.access
 syncVersion++;syncUser=null;syncInfo='Disconnected. Local progress is retained.';remoteRows=[];rankData={};syncBusy=false
 try{sessionStorage.removeItem('air-account')}catch{}
 clearTimeout(syncHandle);syncRedraw()
 if(token)callService('/auth/v1/logout?scope=local','POST',null,token).catch(()=>{})
}
function snapshot(){
 return {wordRoots:state.wordRoots,academy:state.academy,hist:state.hist,days:state.days,bookmarks:state.bookmarks,reports:state.air.reports.map(({id,title,day,paper,hits,ids,elapsed})=>({id,title,day,paper,hits,n:ids.length,elapsed})),taken:[...new Set(state.air.reports.flatMap(r=>r.ids))]}
}
function queueSync(){
 if(!syncUser)return
 clearTimeout(syncHandle);syncHandle=setTimeout(()=>syncNow(false),1400)
}
function toRow(x){
 const d=x.data||{},hist={}
 for(const [id,h] of Object.entries(d.hist||{}))if((Object.hasOwn(questions,id)||Object.hasOwn(puzzles,id))&&Number.isInteger(h?.n)&&h.n>0&&Number.isInteger(h.hits)&&h.hits>=0&&h.hits<=h.n&&Number.isFinite(h.last))hist[id]=h
 return {source:String(x.source),data:{wordRoots:typeof RootQuest!=='undefined'?RootQuest.validate(d.wordRoots):{},academy:Academy.validate(d.academy),hist,bookmarks:Array.isArray(d.bookmarks)?d.bookmarks:[],reports:Array.isArray(d.reports)?d.reports.filter(r=>r&&typeof r.title==='string'&&Number.isFinite(r.n)&&Number.isFinite(r.hits)):[],taken:Array.isArray(d.taken)?d.taken:[]}}
}
async function syncNow(manual=false){
 if(!syncUser)return
 if(syncBusy){if(manual)notify('Sync already running.');else queueSync();return}
 syncBusy=true
 const version=syncVersion
 try{
  if(syncUser.expires<Date.now()+90000){
   const result=await callService('/auth/v1/token?grant_type=refresh_token','POST',{refresh_token:syncUser.refresh})
   if(version!==syncVersion)return
   saveAuth(result)
  }
  const {access,id}=syncUser,device_id=getDevice()
  const first=state.air.reports.filter(r=>r.paper!=null&&r.fresh).reverse().map(a=>({user_id:id,paper:a.paper,score:a.hits}))
  const previous=localStorage.getItem('air-owner')
  if(previous&&previous!==id){disconnectAccount();syncInfo='This browser profile belongs to another linked account. Use a separate browser profile to keep histories apart.';syncRedraw();return}
  localStorage.setItem('air-owner',id)
  const body={user_id:id,device_id,source:edition,data:snapshot(),updated_at:new Date().toISOString()}
  await callService('/rest/v1/air_devices?on_conflict=user_id,device_id','POST',body,access,'resolution=merge-duplicates,return=minimal')
  if(first.length)await callService('/rest/v1/air_first_scores?on_conflict=user_id,paper','POST',first,access,'resolution=ignore-duplicates,return=minimal')
  const [rows,ranks]=await Promise.all([callService('/rest/v1/air_devices?select=device_id,source,data&user_id=eq.'+id,'GET',null,access),callService('/rest/v1/rpc/air_compare','POST',{},access)])
  if(version!==syncVersion)return
  remoteRows=rows.filter(x=>x.device_id!==device_id).map(toRow)
  rankData=Object.fromEntries(ranks.map(x=>[x.paper,x]))
  syncInfo='Synced at '+new Date().toLocaleTimeString()
 }catch{if(version===syncVersion)syncInfo='Sync unavailable. Your device still has your results. Try again online or reconnect your account.'}
 finally{if(version===syncVersion){syncBusy=false;syncRedraw()}}
}
function sharedMisses(){
 const latest={}
 for(const x of remoteRows)for(const [id,h] of Object.entries(x.data.hist))if(h.last>Math.max(latest[id]?.last||0,recent(id).last||0))latest[id]=h
 return Object.keys(latest).filter(id=>latest[id].miss)
}
function reviewRemote(){
 const ids=sharedMisses().slice(0,12)
 if(ids.length)begin('Cross-device review',ids)
}
function syncHome(){
 const rows=[{source:edition+' · here',data:snapshot()},...remoteRows]
 const sums=rows.map(row=>Object.values(row.data.hist).reduce((a,h)=>[a[0]+h.n,a[1]+h.hits],[0,0]))
 const total=sums.reduce((a,x)=>[a[0]+x[0],a[1]+x[1]],[0,0])
 const saved=[...new Set(remoteRows.flatMap(x=>x.data.bookmarks))].filter(id=>Object.hasOwn(questions,id)||Object.hasOwn(puzzles,id)).slice(0,12)
 return `<h2 class="sub">Shared training progress</h2>
 <section class="panel"><h3>${syncUser?'PrepAtlas account connected':'Connect a PrepAtlas account'}</h3>
 <p class="note">Use the same account in the AIR 1 module on Catos Web, Android, PrepAtlas and Munnicato. Connecting syncs this browser’s training history, bookmarks, skill review schedule, revision time and test scores. First mock scores enter a comparison with other participating accounts. Only your own rank and group size are shown.</p>
 <p class="note">Your password is used to sign in and is never saved by the app. Detailed test reviews and unfinished sessions stay on this device. Older activities outside this module stay separate.</p>
 ${syncUser?`<div class="syncActions">${btn('pull','Sync now','btn primary')}${btn('disconnect','Disconnect')}</div>`:`<div class="syncFields"><label>Email<input type="email" id="airEmail" autocomplete="email"></label><label>Password<input type="password" id="airPass" autocomplete="current-password"></label></div><div class="syncActions">${btn('connect','Sign in and sync','btn primary',syncBusy?'disabled':'')}${btn('signup','Create account','btn',syncBusy?'disabled':'')}</div>`}
 <p role="status" class="note">${esc(syncInfo)}</p></section>
 <h2 class="sub">${total[0]} attempts · ${pct(total[1],total[0])} correct</h2><div class="reviewList">${rows.map((x,i)=>`<div class="resultrow"><b>${esc(x.source)}</b><span>${sums[i][1]} / ${sums[i][0]} correct · ${x.data.reports.length} tests</span></div>`).join('')}</div>
 <div class="syncActions">${sharedMisses().length?btn('deviceReview','Retry other devices’ misses','btn primary'):''}${saved.length?btn('deviceSaved','Practise shared bookmarks'):''}</div>
 ${remoteRows.map(x=>x.data.reports.length?`<h2 class="sub">${esc(x.source)} results</h2><div class="reviewList">${x.data.reports.slice(0,8).map(a=>`<div class="resultrow"><b>${esc(a.title)}</b><span>${esc(a.day)} · ${a.hits}/${a.n}</span></div>`).join('')}</div>`:'').join('')}`
}
function resumeSync(){
 try{const s=JSON.parse(sessionStorage.getItem('air-account'));if(s?.access){syncUser=s;syncNow()}}catch{}
 window.addEventListener('online',queueSync)
 window.addEventListener('focus',queueSync)
 setInterval(()=>{if(!document.hidden&&!syncBusy&&syncUser)syncNow()},120000)
}

