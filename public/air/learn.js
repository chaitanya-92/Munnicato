'use strict'
const Academy=(()=>{
 const catalogue=Tutor.units,byId=Object.fromEntries(catalogue.map(u=>[u.id,u]))
 const groups=['Quant','LR','VARC','Abstract'],all=[...groups,'Exam']
 const colors=['#ffe195','#9ceaca','#ffd2bf','#c7b7ff','#c2dfff']
 const plans={15:[4,4,5,2],30:[8,7,10,5],60:[15,15,20,10],90:[25,25,30,10],150:[40,30,60,20]}
 const gaps=[1,3,7,14],key='learn:',dat=()=>state.academy??={level:{},days:{},plan:15}
 const B=(action,html,style='btn',attr='')=>btn(key+action,html,style,attr)
 const activePlan=()=>plans[dat().plan]||plans[15]
 const validDate=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)
 function validate(x){
  const s={level:{},days:{},plan:15}
  if(!x||typeof x!=='object')return s
  if(Object.hasOwn(plans,x.plan)&&Number.isInteger(x.plan))s.plan=x.plan
  const count=(n,max=1e8)=>Number.isInteger(n)&&n>=0&&n<=max
  for(const id of Object.keys(byId)){
   const t=x.level?.[id]
   if(t&&count(t.at,1e14)&&count(t.stage,5)&&validDate(t.due)&&count(t.n)&&count(t.ok,t.n)&&count(t.seq))s.level[id]={at:t.at,stage:t.stage,due:t.due,n:t.n,ok:t.ok,seq:t.seq,miss:!!t.miss}
  }
  for(const [d,v] of Object.entries(x.days||{}).filter(([d])=>validDate(d)).sort().slice(-31))
   if(Array.isArray(v)&&v.length===4&&v.every(n=>count(n,86400000)))s.days[d]=v
  return s
 }
 const remote=()=>remoteRows.map(r=>r.data.academy).filter(Boolean)
 function record(id){
  let t=dat().level[id]
  for(const x of remote())if(x.level[id]?.at>(t?.at||0))t=x.level[id]
  return t||{at:0,stage:0,due:'',n:0,ok:0,seq:0,miss:false}
 }
 const due=u=>{const h=record(u.id);return !!h.n&&h.due<=today()}
 const dueList=()=>catalogue.filter(due).sort((a,b)=>record(a.id).at-record(b.id).at)
 const daytime=()=>[dat(),...remote()].reduce((acc,s)=>acc.map((ms,i)=>ms+(s.days[today()]?.[i]||0)),[0,0,0,0])
 function totals(){
  const ms=daytime(),targets=activePlan().map(t=>t*60000),done=targets.reduce((v,t,i)=>v+Math.min(t,ms[i]),0)
  return {ms,targets,done,goal:dat().plan*60000}
 }
 let group='Quant',mode='all',homePage='arcade',session=null,opened=false
 const status=u=>{
  const t=record(u.id)
  if(!t.n)return 'New'
  if(t.miss)return 'Retry'
  if(due(u))return 'Due today'
  return t.stage>=5?'Retained':'Review '+shortDate(t.due)
 }
 function shortDate(d){return d===today()?'today':d===today(1)?'tomorrow':new Date(d+'T12:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short'})}
 const tint=u=>colors[all.indexOf(u.group)]
 const countDone=()=>catalogue.filter(u=>record(u.id).n>0).length
 
 function suggest(g,except){
  const set=catalogue.filter(u=>(!g||g===u.group)&&u.id!==except)
  return set.filter(due).sort((a,b)=>record(a.id).at-record(b.id).at)[0]||set.find(u=>!record(u.id).n)||set.sort((a,b)=>record(a.id).at-record(b.id).at)[0]
 }
 const priority=()=>{
  const {ms,targets}=totals()
  const order=groups.map((_,i)=>i).sort((i,j)=>ms[i]/targets[i]-ms[j]/targets[j])
  return groups[order[0]]
 }
 function banner(){
  const n=dueList().length,t=totals()
  return `<section class="lm-door"><div class="lm-door-left"><span class="lm-icon">${ico('book',23)}</span><div><h3>Learn &amp; remember</h3><p>${n?n+(n===1?' skill due':' skills due'):countDone()+' of 77 skills started'} · ${clock(t.done)} / ${dat().plan} min</p></div></div>${B('open','Learn','btn primary')}</section>`
 }
 const steps=(n=0)=>`<span class="lm-steps" aria-label="Recall level ${n} of 5">${Array.from({length:5},(_,i)=>'<i class="'+(i<n?'won':'')+'"></i>').join('')}</span>`
 const pet=()=>`<svg class="lm-pet" aria-hidden="true" viewBox="0 0 156 105" shape-rendering="crispEdges">
 <path fill="#b0a0ee" d="M5 83h149v10H5z"/><path fill="#211e2d" d="M35 66h93v7h5v16h-5v4H35v-5h-5V71h5z"/><path fill="#f7a08c" d="M35 71h92v17H35z"/><path fill="#fff9e5" d="M66 74h62v11H66z"/>
 <path fill="#211e2d" d="M47 48h90v22H47z"/><path fill="#8ce7c6" d="M52 52h80v14H52z"/><path fill="#fff9e5" d="M59 55h60v8H59z"/>
 <image href="./cat.svg" width="62" height="56" x="58" y="0"/>
 <path fill="#ffdf54" stroke="#211e2d" stroke-width="2" d="M29 14l4 10 10 4-10 4-4 10-4-10-10-4 10-4zM137 5l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>
 </svg>`
 function hub(){
  const {ms,targets,done,goal}=totals(),dueNow=dueList(),plan=dat().plan
  const suggestion=dueNow[0]||suggest(priority())
  const shown=mode==='due'?dueNow:catalogue.filter(u=>u.group===group)
  const hero=`<section class="lm-lead"><div><div class="eyebrow">${ico('bolt')} SKILL SCHOOL</div>
   <h1>Learn &amp; remember</h1><p>${countDone()} / 77 started · ${dueNow.length} due today</p>
   ${B((dueNow.length?'review/':'start/')+suggestion.id,dueNow.length?'Review now':'Learn '+esc(suggestion.name.toLowerCase()),'btn primary')}</div>${pet()}</section>`
  return `<main class="wrap lm"><div class="lm-top">${B('exit','Back to '+esc(labels[homePage]||'Arcade'),'link')}${B('guide',ico('info',17)+' How to remember','link')}</div>
   ${hero}
   <div class="lm-title"><h2>Daily revision</h2><b>${clock(done)} / ${plan} min</b></div>
   <div class="lm-controls">${Object.keys(plans).map(k=>B('plan/'+k,k+'m','lm-choice','aria-pressed="'+(Number(k)===plan)+'"')).join('')}</div>
   <div class="lm-split">${groups.map((g,i)=>B('quick/'+g,`<div><b>${g}</b>${ico(ms[i]>=targets[i]?'check':'play',15)}</div><progress value="${Math.min(ms[i],targets[i])}" max="${targets[i]}"></progress><small>${clock(ms[i])} / ${targets[i]/60000} min</small>`,'lm-block','style="--tint:'+colors[i]+'"')).join('')}</div>
   <p class="lm-help">Tap a section for quick recall. Only active recall time counts. Lessons and mocks are separate.</p>
   <div class="lm-title"><h2>${mode==='due'?'Review queue':'Skill library'}</h2>${B(mode==='due'?'all':'due',mode==='due'?'All skills':'Review ('+dueNow.length+')','btn small')}</div>
   ${mode==='all'?'<div class="lm-controls">'+all.map(g=>B('group/'+g,g,'lm-choice','aria-pressed="'+(group===g)+'"')).join('')+'</div>':''}
   ${mode==='all'&&group==='VARC'&&typeof RootQuest!=='undefined'?RootQuest.banner():''}
   <div class="lm-modules">${shown.map(u=>B('start/'+u.id,`<div class="lm-row"><small>${esc(u.group)}</small>${steps(record(u.id).stage)}</div><h3>${esc(u.name)}</h3><div class="lm-row"><span>${status(u)}</span>${ico('play',15)}</div>`,'lm-module','style="--tint:'+tint(u)+'"')).join('')||'<p>All caught up. Learn a new method or take a short recall round.</p>'}</div></main>`
 }
 function how(){
  return `<main class="lm lm-room"><div class="lm-top">${B('home','Back to skills','btn small')}</div>
  <h1>How to remember</h1>
  <div class="panel lm-sheet"><h3>1. Understand the move</h3><p>Follow one example. Close it and teach the method to an imaginary classmate in one sentence.</p>
  <h3>2. Try it unaided</h3><p>Use a hint during the guided turn. Then solve a different example from memory. Mark guesses before answering.</p>
  <h3>3. Return after a gap</h3><p>A correct unaided recall schedules the next check in 1, 3, 7 and then 14 days. After that, return every 30 days. Extra wins on the same day do not skip levels.</p>
  <h3>4. Repair a miss</h3><p>A miss, hint or guess puts the skill back in today’s queue. Identify the step that broke down, then retry. Start with two new methods per day.</p>
  <h3>5. Keep revision short</h3><p>Start with 15 minutes. The timer pauses when the app is hidden or after 90 seconds of inactivity. Only answered recall questions earn time. Use a longer plan when you have room.</p>
  ${B('home','Choose a skill','btn primary')}</div></main>`
 }
 function beginLesson(id,phase='learn',quick=false){
  const u=byId[id];if(!u)return
  group=u.group
  session={id,phase,quick,used:false,guess:false,feedback:null,choice:null,elapsed:0,since:0,last:Date.now()}
  setQuestion(phase)
 }
 function setQuestion(phase){
  const r=session,u=byId[r.id],t=record(u.id)
  const n=phase==='learn'?0:phase==='guide'?1:2+t.seq
  const q=u.create(n)
  Object.assign(r,{phase,n,q,choices:shuffle(q.options,seeded(r.id+'-'+n+'-order')),covered:false,used:false,guess:false,feedback:null,choice:null,elapsed:0,since:0,last:Date.now(),paused:false,shown:false,hintVisible:false})
  r.covered=!(q.memory||q.memoryArt)
  if(phase==='recall'&&r.covered&&!document.hidden)r.since=Date.now()
 }
 function active(){
  return page==='learn'&&session&&session.phase==='recall'&&!session.feedback&&session.covered&&!session.paused&&!document.hidden
 }
 function harvest(){
  const r=session
  if(!r||!r.since)return
  const now=Date.now(),until=Math.min(now,r.last+90000)
  r.elapsed+=Math.max(0,until-r.since)
  r.since=0
  if(now>=r.last+90000)r.paused=true
 }
 function resume(){
  if(active()&&!session.since)session.since=Date.now()
 }
 function timer(){
  if(!active())return
  harvest();resume()
  const field=$('#lmClock')
  if(field)field.textContent=session.paused?'Paused':clock(session.elapsed)
 }
 function attention(){
  if(page==='learn'&&session&&!session.feedback){
   harvest();session.last=Date.now();session.paused=false;resume()
  }
 }
 function grade(v){
  const r=session
  if(!r||r.feedback||!r.covered||r.phase==='learn')return
  const q=r.q,hit=String(v)===q.answer
  harvest()
  r.choice=String(v);r.feedback=hit?'hit':'miss'
  if(r.phase==='recall'){
   const t=record(r.id),clean=hit&&!r.guess&&!r.used,s=dat()
   const grow=!t.n||t.due<=today()
   const stage=!clean?0:Math.min(5,t.stage+Number(grow))
   const next=!clean?today():grow?today(gaps[stage-1]||30):t.due
   s.level[r.id]={at:Date.now(),stage,due:next,n:t.n+1,ok:t.ok+Number(clean),seq:t.seq+1,miss:!clean}
   const i=groups.indexOf(byId[r.id].group)
   if(i>=0){
    const day=s.days[today()]??=[0,0,0,0]
    day[i]+=Math.min(180000,r.elapsed)
   }
   for(const d of Object.keys(s.days).sort().slice(0,-31))delete s.days[d]
   state.days[today()]=(state.days[today()]||0)+1
   persist();queueSync()
   if(clean&&grow)celebrate()
  }
  sound(hit)
 }
 function tile(q,v){return q.tiles?'<span class="lm-tile">'+q.tiles[v]+'</span>':''}
 function exercise(){
  const r=session,u=byId[r.id],q=r.q,t=record(r.id)
  const teaching=r.phase==='learn',guided=r.phase==='guide',recall=!teaching&&!guided,done=!!r.feedback
  const ans=`<div class="lm-answer">${tile(q,q.answer)}<b>${esc(q.answer)}</b></div>`
  let content=''
  if(teaching){
   content=`<section class="lm-method"><h3>The method</h3><p>${esc(u.method)}</p></section>
   <section class="panel lm-sheet"><div class="eyebrow">WORKED EXAMPLE</div>${q.memoryArt||''}${q.memory?'<b class="lm-digits">'+q.memory+'</b>':''}
   <h2>${esc(q.prompt)}</h2>${q.art||''}${ans}<p>${esc(q.why)}</p></section>
   <div class="lm-cue"><b>Memory cue</b><p>${esc(u.cue)}</p></div>
   <p>Explain the method in your own words. Then close the example and try it.</p>
   <div class="lm-actions">${B('guided','Try with guidance','btn primary')}${B('solo','Test my recall')}</div>`
  }else if(!r.covered){
   content=`<section class="panel lm-sheet"><h2>Memorise this pattern</h2>${q.memoryArt||'<b class="lm-digits">'+esc(q.memory)+'</b>'}<p>${esc(u.method)}</p>${B('cover','Hide and try','btn primary')}</section>`
  }else{
   const typed=recall&&q.numeric&&!r.shown&&!done
   const options=r.choices.map((v,j)=>B('pick/'+j,`<b>${q.tiles?esc(v):letter(j)}</b>${q.tiles?tile(q,v):'<span>'+esc(v)+'</span>'}`,'lm-option '+(done?(v===q.answer?'good':v===r.choice?'bad':''):''),done?'disabled':'')).join('')
   content=`<section class="panel lm-sheet"><div class="lm-row"><span class="eyebrow">${guided?'GUIDED TRY':'FROM MEMORY'}</span>${recall?'<span id="lmClock" class="timer">'+clock(r.elapsed)+'</span>':''}</div>
   <h2>${esc(q.prompt)}</h2>${q.art||''}
   ${guided?'<p class="lm-hint">'+esc(u.cue)+'</p>':''}
   ${typed?`<div class="lm-entry"><input type="text" inputmode="decimal" id="lmInput" autocomplete="off" placeholder="Your answer" aria-label="Numerical answer">${q.unit?'<b>'+esc(q.unit)+'</b>':''}${B('check','Check','btn primary')}</div>`:done&&q.numeric&&!r.shown?'<p>Your answer · '+esc(r.choice)+'</p>':'<div class="lm-options '+(q.tiles?'lm-visual':'')+'">'+options+'</div>'}
   ${done?'':`<div class="lm-actions">${B('hint',r.hintVisible?'Hide hint':'Hint','btn small')}${typed?B('reveal','Choices + hint','btn small'):''}${recall?B('guess','Guess','btn small '+(r.guess?'chosen':''),'aria-pressed="'+r.guess+'"'):''}</div><p class="lm-hint" id="lmHint" ${r.hintVisible?'':'hidden'}>${esc(u.method)} ${esc(u.cue)}</p>`}
   ${done?`<div id="lmFeedback" class="lm-result ${r.feedback}" role="status"><h3>${r.feedback==='hit'?'Correct':'Let’s fix that'}</h3>${ans}<p>${esc(q.why)}</p>
   ${recall?'<b>'+(t.miss?'Retry today without help':'Review '+shortDate(t.due))+'</b>':''}</div>`:''}
   </section>`
   if(done){
    const time=totals(),index=groups.indexOf(u.group),met=index>=0&&time.ms[index]>=time.targets[index]
    if(guided)content+=`<div class="lm-actions">${B('solo','Try from memory','btn primary')}${B('again','See the method')}</div>`
    else content+=`<div class="lm-score">${steps(t.stage)} <span>${t.ok} / ${t.n} unaided · ${clock(time.done)} today</span></div>
    <div class="lm-actions">${t.miss?B('solo','Retry unaided','btn primary'):B('next',r.quick?(met?'Next section':'Next drill'):'Next skill','btn primary')}
    ${t.miss?B('again','Review method'):B('solo','Another example')}${B('home','Finish')}</div>`
   }else if(recall)content+='<p class="lm-help">A hint or guess keeps this skill in today’s review queue. Try to explain your choice first.</p>'
  }
  const step=teaching?0:guided?1:2
  return `<main class="lm lm-room" style="--tint:${tint(u)}"><div class="lm-top">${B('home','All skills','btn small')}<b>${esc(u.group)}</b>${steps(t.stage)}</div><h1>${esc(u.name)}</h1>
  <div class="lm-track">${['Learn','Try','Recall'].map((label,i)=>'<span '+(i===step?'aria-current="step"':'')+'>'+label+'</span>').join('')}</div>${content}</main>`
 }
 function draw(top=true){
   root.innerHTML=(session?'':header())+(session?exercise():opened?how():hub())
   if(top)window.scrollTo(0,0)
   if(session?.feedback){const f=$('#lmFeedback');if(f?.getBoundingClientRect().bottom>window.innerHeight-65)f.scrollIntoView({block:'center'})}
 }
 function back(){
  if(page!=='learn')return false
  harvest()
  if(session||opened){session=null;opened=false;draw()}
  else{page=homePage;render(true)}
  return true
 }
 function action(value){
  const [cmd,v]=value.split('/'),r=session
  const input=$('#lmInput'),draft=input?.value
  if(cmd==='open'){
   if(page!=='learn')homePage=page
   page='learn';mode='all';opened=false;session=null
  }else if(cmd==='exit'||cmd==='home'){back();return}
  else if(cmd==='group'){group=v;mode='all'}
  else if(cmd==='guide')opened=true
  else if(cmd==='plan'&&Object.hasOwn(plans,v)){dat().plan=+v;persist()}
  else if(cmd==='all'||cmd==='due')mode=cmd
  else if(cmd==='start'||cmd==='review')beginLesson(v,cmd==='review'||mode==='due'?'recall':'learn')
  else if(cmd==='quick')beginLesson(suggest(v).id,'recall',true)
  else if(!r)return
  else if(cmd==='guided'||cmd==='solo'||cmd==='again')setQuestion(cmd==='guided'?'guide':cmd==='solo'?'recall':'learn')
  else if(cmd==='cover'){r.covered=true;r.last=Date.now();resume()}
  else if(cmd==='pick'&&r.choices[v]!=null)grade(r.choices[v])
  else if(cmd==='check'){
    const a=draft?.trim().replace(/%$|km$/i,'').trim()
    if(!a||!/^(\d+(\.\d*)?|\.\d+)$/.test(a))return notify('Enter a number first.')
    grade(String(Number(a))+(r.q.unit||''))
  }else if(cmd==='hint'||cmd==='guess'||cmd==='reveal'){
    if(cmd==='guess')r.guess=!r.guess
    else{r.used=true;r.hintVisible=cmd==='reveal'||!r.hintVisible;if(cmd==='reveal')r.shown=true}
    draw(false);if(draft&&$('#lmInput'))$('#lmInput').value=draft
    return
  }else if(cmd==='next'){
    const x=totals(),i=groups.indexOf(group)
    if(r.quick&&x.done===x.goal){session=null;draw();notify('Daily revision complete.');return}
    const g=r.quick&&x.ms[i]>=x.targets[i]?priority():group
    const u=suggest(g,r.id)
    beginLesson(u.id,r.quick||due(u)?'recall':'learn',r.quick)
  }
  draw()
 }
 function init(){
   dat()
   document.addEventListener('visibilitychange',()=>{if(document.hidden)harvest();else resume()})
   window.addEventListener('pagehide',harvest)
   window.addEventListener('pageshow',resume)
   for(const e of ['pointerdown','input','keydown','scroll'])document.addEventListener(e,attention,{passive:true})
   document.addEventListener('keydown',e=>{
    if(page!=='learn'||modal.open||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
    if(e.key==='Escape')return back()
    if(e.key==='Enter'&&e.target.id==='lmInput')return action('check')
    if(session?.covered&&session.phase!=='learn'&&!session.feedback&& !$('#lmInput')&&/^[1-4]$/.test(e.key))action('pick/'+(+e.key-1))
   })
   setInterval(timer,500)
   if(window.location?.hash==='#learn'&&!state.air.attempt){homePage='arcade';page='learn'}
 }
 return {banner,action,draw,init,back,validate,totals,record,dueList}
})()

