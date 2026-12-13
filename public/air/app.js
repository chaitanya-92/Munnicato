'use strict'
const root=document.querySelector('#app'),modal=document.querySelector('#modal')
const $=s=>document.querySelector(s)
const icons={
 arcade:'<path d="M8 6h8q4 0 5 6l1 5c.4 3-2.6 4-4.5 2L15 16H9l-2.5 3c-2 2-5 1-4.5-2l1-5q1-6 5-6Z"/><path d="M6 11h4m-2-2v4m7-1h.1m2.4-2h.1"/>',
 book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14Z"/>',
 review:'<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/><path d="M12 7v5l3 2"/>',
 stats:'<path d="M4 21v-8h3v8zm7 0V4h3v17zm7 0V9h3v12z"/>',
 sound:'<path d="M2 9h4l6-5v16l-6-5H2ZM16 8q4 4 0 8m3-11q7 7 0 14"/>',
 muted:'<path d="M2 9h4l6-5v16l-6-5H2Zm14 0 6 6m-6 0 6-6"/>',
 play:'<path fill="currentColor" stroke-width="1.5" d="M6 4.1c0-1 .8-1.4 1.6-.9l13 8q1.1.8 0 1.6l-13 8c-.8.5-1.6.1-1.6-.9Z"/>',
 flame:'<path d="M10 2h4v3h2v3h2v3h2v6h-2v3h-3v2H8v-2H5v-3H3v-6h2V8h2v3h2V7h2V4h-1Z" fill="#ff863c" stroke-width="1.5" stroke-linejoin="miter"/><path d="M10 19v-4h2v-3h2v3h1v4Z" fill="#ffde57" stroke="none"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 save:'<path d="M5 3h14v18l-7-5-7 5Z"/>',
 saved:'<path d="M5 3h14v18l-7-5-7 5Z" fill="#a287fe"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 bolt:'<path d="M13 1 4 14h7l-1 9 10-14h-8Z" fill="#ffde4a" stroke-width="1.8"/>',
 search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.3"/>',
 pause:'<path stroke-width="4" d="M8 6v12M16 6v12"/>',
}
const ico=(n,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${icons[n]}</svg>`
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(key,html,css='btn',attr='')=>`<button type="button" data-do="${esc(key)}" class="${css}" ${attr}>${html}</button>`
const iconBtn=(name,icon,label)=>btn(name,ico(icon),'icon',`aria-label="${label}" title="${label}"`)
icons.air=icons.target
const labels={arcade:'Arcade',air:'AIR 1',book:'Practice',review:'Review',stats:'Progress'}
const today=(offset=0)=>{let d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
const list=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const letter=i=>String.fromCharCode(65+i)
const pct=(a,b)=>b?Math.round(a/b*100)+'%':'—'
const clock=ms=>[Math.floor(ms/60000),Math.floor(ms/1000)%60].map(n=>String(n).padStart(2,'0')).join(':')
const questions={},topics={},puzzles={},stacks=[]
for(const unit of BANK){
 ;(topics[unit.topic]??=[]).push(unit)
 for(const q of unit.qs) questions[q.id]={...q,unit,group:unit.group,topic:unit.topic}
 if(unit.topic==='Para jumbles') stacks.push(unit.qs[0])
}
for(const g of games)for(const idx of seeds[g.id]){
  const id=g.id+'_'+idx
  puzzles[id]={id,idx,kind:g.id,group:g.group,topic:g.name}
}
const get=id=>questions[id]||puzzles[id]
const storeKey='catos.arcade.v1'
let state={hist:{},days:{},sprints:{},sound:false,run:null,bookmarks:[]},storageIssue=false
try{Object.assign(state,JSON.parse(localStorage.getItem(storeKey)||'{}'))}catch{storageIssue=true}
function persist(){try{localStorage.setItem(storeKey,JSON.stringify(state));storageIssue=false}catch{storageIssue=true;notify('Storage unavailable. Progress is limited to this tab.')}}
let page='arcade',filter='All games',subject='VARC',reviewMode='Mistakes',practiceSize=5,practiceMode='Mixed',search='',toastTime,audioCtx,waitToStart=null
function notify(s){const t=$('#toast');t.textContent=s;t.classList.add('show');clearTimeout(toastTime);toastTime=setTimeout(()=>t.classList.remove('show'),2400)}
function sound(ok=true){
 if(!state.sound)return
 try{
  const ac=audioCtx??=new AudioContext();ac.resume()
  ;(ok?[523,659,784]:[330,247]).forEach((n,i)=>{
   const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.08
   o.type='triangle';o.frequency.value=n;g.gain.setValueAtTime(.07,t);g.gain.exponentialRampToValueAtTime(.0001,t+.2);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.21)
  })
 }catch{}
}
function streak(){
 let i=state.days[today()]?0:1,n=0
 while(state.days[today(-i++)])n++
 return n
}
function header(){
 const n=streak()
 return `<header><div class="wrap hdr">${btn('nav:arcade','<img src="./cat.svg" width="42" height="38" alt="">Catos','logo')}
 <nav aria-label="Main">${Object.entries(labels).map(([k,v])=>btn('nav:'+k,ico(k,21)+v,'navbtn '+(page===k?'here':''),page===k?'aria-current="page"':'')).join('')}</nav>
 <div class="hud">${btn('nav:stats',ico('flame',22)+'<b>'+n+'</b><span>day streak</span>','streak',`aria-label="${n} day streak. View progress"`)}${iconBtn('sound',state.sound?'sound':'muted',state.sound?'Mute sound':'Enable sound')}</div>
 </div></header>`
}
function tabs(items,active,key){return `<div class="tabs">${items.map(x=>btn(key+':'+x,esc(x),'tab '+(x===active?'active':''),`aria-pressed="${x===active}"`)).join('')}</div>`}
const art=kind=>`<canvas data-art="${kind}" aria-hidden="true"></canvas>`
function card(g){
 return btn('game:'+g.id,`<div class="art" style="--tint:${g.color}">${art(g.id)}<span class="tag">${g.group}</span></div><div class="cardinfo"><div><h3>${g.name}</h3><p>${g.desc}</p></div><span class="play">${ico('play',17)}</span></div>`,'game',`aria-label="Play ${g.name}. ${g.desc}"`)
}
function home(){
 const best=state.sprints[today()],started=state.run?.day===today()
 return `<section class="hero"><div class="scene">${art('sky')}</div>
 <div class="heroText"><div class="eyebrow">${ico('bolt',20)} MAH MBA CET</div>
 <h1>Daily Sprint</h1><p>${best!=null?'Today’s best score · '+best+'/10':'10 questions <i></i> 5 VARC + 5 LR'}</p>
 ${btn(started?'resume':'daily',ico('play',18)+(started?'Resume sprint':best!=null?'Replay sprint':'Start sprint'),'btn primary large')}${btn('airTab:Train','AIR 1 training','btn trainLink')}</div></section>
 ${typeof Academy!=="undefined"?Academy.banner():""}
 ${typeof RootQuest!=='undefined'&&filter!=='LR'?RootQuest.banner():''}
 <div class="gamehead"><h2><span class="widehead">Game library</span><span class="slimhead">Games</span></h2>${tabs(['All games','VARC','LR'],filter,'filter')}</div>
 <section class="cards">${games.filter(g=>filter==='All games'||g.group===filter).map(card).join('')}</section>${challengeList()}`
}
const recent=id=>state.hist[id]||{}
function resumable(){
 const r=state.run
 return r&&!(page==='arcade'&&r.day===today())?`<div class="resume"><div>${ico('pause',18)} <b>${esc(r.title)}</b> · ${r.done.length}/${r.ids.length} done</div>${btn('resume','Resume','btn small')}</div>`:''
}
function pageHead(title,desc){return `<div class="pagehead"><h1>${title}</h1><p>${desc}</p></div>`}
function available(topic){
 return topics[topic].filter(u=>practiceMode==='Mixed'||(practiceMode==='Unseen'?u.qs.every(q=>!seen(q.id)):u.qs.every(q=>q.difficulty==='hard')))
}
function practiceList(){
 const names=Object.keys(topics).filter(t=>topics[t][0].group===subject&&t.toLowerCase().includes(search.trim().toLowerCase())).sort((a,b)=>a.localeCompare(b))
 return names.map(t=>{
   const units=available(t),n=units.reduce((a,b)=>a+b.qs.length,0)
   if(!n)return ''
   const seen=units.flatMap(u=>u.qs).filter(q=>recent(q.id).n).length
   return btn('topic:'+t,`<div><h3>${esc(t)}</h3><p>${n} question${n===1?'':'s'}${t==='Reading comprehension'?' · '+units.length+' passages':' · '+seen+' tried'}</p></div><span class="play">${ico('play',16)}</span>`,'topic')
 }).join('')||'<div class="empty">No matching topics. Try a different filter.</div>'
}
function practice(){
 const total=practiceUnits.reduce((n,u)=>n+u.qs.length,0).toLocaleString('en-IN')
 return pageHead('Practice',total+' drill questions across '+Object.keys(topics).length+' topics. Mocks use a separate pool. Get an explanation after every answer.')+
 `<div class="controls"><div>${tabs(['VARC','LR','AR','QA'],subject,'subject')}${tabs(['Mixed','Unseen','Hard'],practiceMode,'mode')}</div>
 <div class="search"><label>${ico('search',19)}<input id="find" placeholder="Find a topic" aria-label="Find a topic" value="${esc(search)}"></label><div class="size">Round size ${tabs(['5','10','20'],String(practiceSize),'size')}</div></div></div>
 <p class="note">Choose a topic to start. Reading rounds use one passage. Other sets stay together, so round sizes can vary.</p>
 <section id="topics" class="topics">${practiceList()}</section>
 <p class="note">Original Catos practice material. These questions are not verified past exam papers. Difficulty labels come from the question bank.</p>`
}
function reviewIds(mode){
 const ids=Object.keys(state.hist).filter(get).sort((a,b)=>recent(b).last-recent(a).last)
 if(mode==='Saved')return state.bookmarks.filter(get).slice().reverse()
 if(mode==='Due')return ids.filter(id=>recent(id).due<=today())
 return ids.filter(id=>recent(id).miss)
}
function itemLabel(id){
 const q=get(id)
 if(q.kind)return q.topic+' · Board '+(seeds[q.kind].indexOf(q.idx)+1)
 return (q.unit.title?q.unit.title+' · ':'')+q.prompt
}
function review(){
 const ids=reviewIds(reviewMode)
 return pageHead('Review','Retry missed rounds, revisit saved items or practise what’s due today.')+
 `<div class="bar">${tabs(['Mistakes','Saved','Due'],reviewMode,'review')}${ids.length?btn('retry','Practise '+Math.min(10,ids.length),'btn primary'):''}</div>
 ${ids.length?`<div class="reviewList">${ids.map(id=>`<div class="reviewitem">${btn('single:'+id,`<small>${get(id).group} · ${esc(get(id).topic)}</small><span>${esc(itemLabel(id))}</span>`,'desc') }${bookmark(id)}</div>`).join('')}</div>`:empty({Saved:'Use the bookmark on any question or game to save it here.',Mistakes:'Missed questions and games appear here until you solve them.',Due:'Solved items come back after 1, 3, 7, 14 and 30 days.'}[reviewMode])}`
}
function empty(desc){return `<div class="empty"><img src="./cat.svg" alt="" width="54"><p>${desc}</p>${btn('nav:book','Choose a topic','btn')}</div>`}
function stats(){
 const rows=Object.keys(state.hist).filter(get)
 const reports=rows.reduce((o,id)=>{
  const q=get(id),h=recent(id),k=q.topic
  const r=o[k]??={n:0,hits:0,time:0,group:q.group,kind:q.kind}
  r.n+=h.n;r.hits+=h.hits;r.time+=h.ms;return o
 },{})
 const all=Object.values(reports),sum=k=>all.reduce((a,o)=>a+o[k],0),n=sum('n')
 const data=[['Day streak',streak()],['Rounds answered',n],['Accuracy',pct(sum('hits'),n)],['Avg. time',n?Math.round(sum('time')/n/100)/10+'s':'—']]
 const bars=list(7,i=>state.days[today(i-6)]||0)
 return pageHead('Progress','Practice answers and game boards each count as one round.')+
 `<div class="metrics">${data.map(([k,v])=>`<div><strong>${v}</strong>${k}</div>`).join('')}</div>
 <div class="dashboard"><section class="panel"><h2>Last 7 days</h2><div class="chart">${bars.map((v,i)=>`<div><b>${v}</b><div style="height:${Math.max(2,v/Math.max(1,...bars)*105)}px"></div>${new Date(today(i-6)+'T12:00:00').toLocaleDateString('en-IN',{weekday:'short'})}</div>`).join('')}</div></section>
 <section class="panel"><h2>Accuracy by skill</h2>${['VARC','LR'].map(g=>{
 const sc=all.filter(x=>x.group===g),total=sc.reduce((n,o)=>n+o.n,0),hits=sc.reduce((n,o)=>n+o.hits,0)
 return `<div class="skill"><b>${g}</b><span>${hits} / ${total} correct</span><b>${pct(hits,total)}</b><progress max="${total||1}" value="${hits}"></progress></div>`}).join('')}</section></div>
 ${n?`<h2 class="sub">Topic results</h2><div class="reviewList">${Object.entries(reports).sort(([,a],[,b])=>a.hits/a.n-b.hits/b.n).map(([t,r])=>btn((r.kind?'game:':'again:')+(r.kind||t),`<b>${esc(t)}</b><span>${r.hits}/${r.n} · ${pct(r.hits,r.n)} · ${Math.round(r.time/r.n/1000)}s avg.</span>`,'resultrow')).join('')}</div>`:''}
 <p class="note">Local progress stays on this device. Optional syncing is under AIR 1. Clearing site data removes the local copy. ${edition==='Catos Android'?'':btn('backup','Export progress','link')+' · '+btn('restore','Import progress','link')}<input type="file" id="upload" accept="application/json" hidden></p>`
}
function render(top=false){
 if(page==='roots')return RootQuest.draw(top)
 if(page==="learn")return Academy.draw(top)
 if(page==='test')return testScreen(top)
 if(page==='play')return showRun(top)
 root.innerHTML=header()+`<main class="wrap">${storageIssue?'<p role="alert">Saving is unavailable in this browser.</p>':''}${resumable()}${typeof Academy!=="undefined"&&(page==="book"||page==="stats"||page==="air"&&airTab==="Train")?Academy.banner():""}${typeof RootQuest!=='undefined'&&(page==='book'&&subject==='VARC'||page==='air'&&airTab==='Train')?RootQuest.banner():''}${({arcade:home,air:airHome,book:practice,review,stats})[page]()}</main>`
 root.querySelectorAll('canvas').forEach(c=>paint(c,c.dataset.art))
 if(top)window.scrollTo(0,0)
}
function prioritized(ids){
 return shuffle(ids).sort((a,b)=>(recent(a).n||0)-(recent(b).n||0)||(recent(a).last||0)-(recent(b).last||0))
}
function daily(){
 const day=today(),rng=seeded('daily'+day),ids=[]
 for(const g of ['VARC','LR']){
   const sub=shuffle(Object.keys(topics).filter(t=>topics[t][0].group===g&&topics[t].some(u=>u.qs.length===1&&!u.context)),rng).slice(0,5)
   for(const topic of sub)ids.push(shuffle(topics[topic].filter(u=>u.qs.length===1&&!u.context),rng)[0].qs[0].id)
 }
 begin('Daily Sprint',shuffle(ids,rng),day)
}
function topicRound(t){
 if(!Object.hasOwn(topics,t)){page='air';airTab='Papers';return render(true)}
 const pool=shuffle(available(t)).sort((a,b)=>Number(a.qs.some(q=>recent(q.id).n))-Number(b.qs.some(q=>recent(q.id).n)))
 const ids=[]
 for(const unit of pool){
  if(ids.length>=practiceSize||t==='Reading comprehension'&&ids.length)break
  ids.push(...unit.qs.map(q=>q.id))
 }
 begin(t,ids)
}
function gameRound(kind){begin(gameMap[kind].name,prioritized(seeds[kind].map(i=>kind+'_'+i)).slice(0,3))}
function confirmAction(title,desc,action,fn){
 waitToStart=fn
 modal.innerHTML=`<h2>${title}</h2><p>${desc}</p><div class="bar">${btn('cancel','Cancel')}${btn('confirm',action,'btn primary')}</div>`
 modal.showModal()
}
function begin(title,ids,day=null){
 if(!ids.length)return notify('There are no items in this selection.')
 const start=()=>{
  state.run={title,ids,day,from:page==='play'?(state.run?.from||'arcade'):page,done:[],time:0,pick:[],slot:0}
  openRun()
 }
 if(state.run&&!finished())confirmAction('Start a new session?',`This will close ${esc(state.run.title)}. Your completed answers will stay in Progress.`,'Start new',start)
 else start()
}
function finished(){return state.run?.done.length===state.run?.ids.length&&!state.run?.feedback}
function current(){const r=state.run;return get(r.ids[r.done.length-(r.feedback?1:0)])}
function board(q){return buildBoard(q.kind,q.idx,stacks[q.idx])}
let tick=0
function collect(){
 if(!tick)return
 const r=state.run
 if(r&&!r.feedback&&!finished())r.time+=Math.max(0,Date.now()-tick)
 tick=0
}
function startTimer(){if(page==='play'&&!state.run.feedback&&!finished()&&!document.hidden)tick=Date.now()}
function openRun(){page='play';persist();startTimer();render(true)}
function leaveRun(){
 collect()
 const r=state.run
 page=r.from
 if(finished())state.run=null
 persist();render(true)
}
function bookmark(id){
 const on=state.bookmarks.includes(id)
 return iconBtn('bookmark:'+id,on?'saved':'save',on?'Remove bookmark':'Save for review')
}
function showRun(top=false){
 const r=state.run
 if(finished())return summary()
 const q=current(),b=q.kind?board(q):null,i=r.done.length-(r.feedback?1:0),n=r.ids.length
 const saveScroll=$('.passage')?.scrollTop||0
 const tag=q.kind?q.group+' · '+q.topic:r.title===q.topic?q.group+' · '+q.topic:r.title+' · '+q.topic
 const ready=b?r.pick.filter(v=>v!=null).length===b.answer.length:r.pick.length===1
 const card=`<section class="panel question"><div class="qtag"><b>${esc(tag)}</b>${bookmark(q.id)}</div>
 ${b?gameBoard(q,b):mcq(q)}
 ${r.feedback?feedback(q,b):''}
 <div class="actions">${r.feedback?'':btn('skip','Skip','link')+btn('tagGuess',r.guess?'Guessed':'Guess','btn small '+(r.guess?'chosen':''))}${r.feedback?btn('next',r.done.length===n?'See results':'Next','btn primary large'):btn('check','Check answer','btn primary',ready?'':'disabled')}</div></section>`
 const context=q.unit?.context
 const view=r.view||(r.feedback?'Question':(q.unit?.title?'Passage':'Clues'))
 const switcher=context?'<div class="contextSwitch">'+tabs([q.unit.title?'Passage':'Clues','Question'],view,'context')+'</div>':''
 root.innerHTML=`<div class="playbar"><div class="wrap">${iconBtn('pause','close','Pause and exit')}<div class="track"><b>${i+1} / ${n}</b><progress max="${n}" value="${r.done.length}"></progress></div><span class="timer">${ico('clock',18)}<span id="timer">${clock(r.time+(tick?Date.now()-tick:0))}</span></span></div></div>
 <main class="session ${context?'withText':''} ${view==='Question'?'seeQ':'seeText'}">${switcher}${context?`<section class="panel passage"><h2>${esc(q.unit.title||'Clues')}</h2>${q.unit.context.split(/\n\n/).map(s=>`<p>${esc(s)}</p>`).join('')}</section>`:''}${card}</main>`
 if($('.passage')&&!top)$('.passage').scrollTop=saveScroll
 if(view==='Question'&&context&&top&&r.lastPos) $('.passage').scrollTop=r.lastPos
 if(top)window.scrollTo(0,0)
}
function mcq(q){
 const r=state.run
 return `<h2 class="prompt">${esc(q.prompt)}</h2>${displayMaterial(q)}<div class="options ${q.figures?'visualOpts':''}">${q.choices.map((s,i)=>{
  const hit=r.pick[0]===i
  const css=r.feedback?(i===q.correct?'yes':hit?'no':''):hit?'selected':''
  return btn('option:'+i,`<b>${letter(i)}</b><span>${pickText(q,i)}</span>`,'choice '+css,r.feedback?'disabled':`aria-pressed="${hit}"`)
 }).join('')}</div>`
}
function gameBoard(q,b){
 const r=state.run,p=r.pick,lock=r.feedback?'disabled':'',tip=`<p class="tip">${esc(gameMap[q.kind].tip)}</p>`
 const stateClass=i=>!lock?'':p[i]===b.answer[i]?'yes':'no'
 let ui=''
 if(q.kind==='words'){
  ui=`<div class="pairs">${b.choices.map((w,i)=>btn('pair:'+i,`<b>${letter(i)}</b>${w}`,'pair '+stateClass(i)+(r.slot===i&&!lock?' selected':p[i]!=null?' filled':''),lock)+btn('meaning:'+i,`<b>${p.includes(i)?letter(p.indexOf(i)):'?'}</b>${b.defs[i]}`,'pair meaning '+(p.includes(i)?'filled '+stateClass(p.indexOf(i)):''),lock)).join('')}</div>`
 }else if(q.kind==='seats'){
  ui=`<ul class="clues">${b.clues.map(c=>'<li>'+esc(c)+'</li>').join('')}</ul><div class="rail">${b.choices.map((_,i)=>btn('seat:'+i,`<small>${i+1}</small>${p[i]||'·'}`,'seat '+stateClass(i)+(i===r.slot&&!lock?' selected':''),lock)).join('')}</div>
   <div class="rail cats">${b.choices.map((c,i)=>btn('cat:'+i,`<img src="./cat.svg" alt="">${c}`,'kitty '+(p.includes(c)?'used':''),lock)).join('')}</div>`
 }else if(q.kind==='read'){
  ui=`<h2 class="prompt">${esc(b.claim)}</h2><div class="options">${b.choices.map((v,i)=>btn('option:'+i,`<b>${letter(i)}</b>${esc(v)}`,'choice '+(lock?b.answer[0]===i?'yes':p[0]===i?'no':'':p[0]===i?'selected':''),lock)).join('')}</div>`
 }else if(q.kind==='stack'){
  ui=`<div class="rail tiles">${b.choices.map((_,i)=>btn('unpick:'+i,p[i]!=null?letter(p[i]):String(i+1),'seat '+(p[i]==null?'dim':'filled')+' '+stateClass(i),lock||p[i]==null?'disabled':'')).join('')}</div><div class="options">${b.choices.map((v,i)=>btn('stack:'+i,`<b>${letter(i)}</b><span>${esc(v)}</span>${p.includes(i)?'<em>'+ (p.indexOf(i)+1)+'</em>':''}`,'choice '+(p.includes(i)?'selected':''),lock)).join('')}</div>`
 }else if(q.kind==='cipher'){
  ui=`<div class="codes">${b.examples.map(([x,y])=>`<div>${x} = <b>${y}</b></div>`).join('')}</div>
  <div class="rail tiles">${Array.from(b.word).map((v,i)=>btn('unpick:'+i,`<small>${v}</small>${p[i]??'_' }`,'seat '+stateClass(i),lock||p[i]==null?'disabled':'')).join('')}</div>
  <div class="keys">${b.choices.map((v,i)=>{const used=b.choices.slice(0,i+1).filter(x=>x===v).length<=p.filter(x=>x===v).length||p.length>=b.answer.length;return btn('key:'+i,v,'btn '+(used?'used':''),lock||used?'disabled':'')}).join('')}</div>`
 }else if(q.kind==='route'){
  ui=`<ol class="steps">${b.steps.map((step,i)=>`<li><small>${i+1}.</small> ${step}</li>`).join('')}</ol>
  <div class="map">${list(49,i=>btn('option:'+i,i===24?'<img src="./cat.svg" alt="Start">':lock&&i===b.answer[0]?ico('check'):p[0]===i?'●':lock&&b.trail.includes(i)?'·':'','square '+(lock&&i===b.answer[0]?'yes':p[0]===i?(lock?'no':'selected'):lock&&b.trail.includes(i)?'trail':''),`${lock} aria-label="Row ${Math.floor(i/7)+1}, column ${i%7+1}${i===24?', start':''}"`)).join('')}</div>`
 }
 return tip+ui
}
function feedback(q,b){
 const r=state.run,f=r.feedback,good=f==='hit'
 const solution=!b?q.choices[q.correct]:q.kind==='stack'?b.answer.map(letter).join(' · '):q.kind==='read'?b.choices[b.answer[0]]:q.kind==='seats'?b.answer.join('  '):q.kind==='cipher'?b.answer.join(''):''
 const answer=b?b.explanation:q.explanation
 return `<div class="feedback ${good?'right':'wrong'}" role="status"><h3>${good?ico('check')+' Correct':f==='skip'?'Skipped':'Incorrect'}</h3>
 ${solution?`<b>${esc(solution)}</b>`:''}
 <p>${esc(answer)}</p></div>`
}
function evaluate(skipped=false){
 const r=state.run
 if(r.feedback||finished())return
 const q=current(),ans=q.kind?board(q).answer:[q.correct]
 if(!skipped&&r.pick.filter(v=>v!=null).length!==ans.length)return
 collect()
 r.view="Question"
 const hit=!skipped&&ans.every((v,i)=>r.pick[i]===v)
 const h=recent(q.id),stage=hit?Math.min((h.stage||0)+1,5):0
 state.hist[q.id]={n:(h.n||0)+1,hits:(h.hits||0)+Number(hit),miss:!hit,last:Date.now(),ms:(h.ms||0)+r.time,stage,due:today([1,1,3,7,14,30][stage])}
 state.days[today()]=(state.days[today()]||0)+1
 addLog(q,hit,r.time,!!r.guess,skipped);r.guess=false;queueSync()
 r.done.push({id:q.id,ms:r.time,hit})
 r.feedback=hit?'hit':skipped?'skip':'miss'
 if(r.day&&r.done.length===r.ids.length)state.sprints[r.day]=Math.max(state.sprints[r.day]||0,r.done.filter(t=>t.hit).length)
 persist();sound(hit);showRun()
 if(hit&&q.kind)celebrate()
 const block=$('.feedback')
 if(block.getBoundingClientRect().bottom>window.innerHeight-85)block.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
function celebrate(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const tray=document.createElement('div');tray.className='burst'
 tray.setAttribute('aria-hidden','true')
 const dots=Array.from({length:20},(_,i)=>{
  const d=document.createElement('i')
  d.style.background=['#9375e8','#ff8b66','#42ba8b','#ffc234'][i%4]
  tray.appendChild(d)
  return d
 })
 document.body.appendChild(tray)
 dots.forEach((d,i)=>{const x=(i%2?1:-1)*(30+Math.random()*220),y=-55-Math.random()*150
  d.animate([{opacity:0,transform:'translate(0,0)'},{opacity:1,transform:'translate('+x*.5+'px,'+y+'px) rotate(90deg)',offset:.4},{opacity:0,transform:'translate('+x+'px,100px) rotate(260deg)'}],{duration:740,delay:(i%4)*32,easing:'ease-out'})})
 setTimeout(()=>tray.remove(),900)
}
function advance(){
 const r=state.run
 if(!r.feedback)return
 const previous=get(r.done.at(-1).id).unit,next=get(r.ids[r.done.length])?.unit
 const same=previous?.context&&previous===next
 r.lastPos=same?($('.passage')?.scrollTop||0):0
 r.view=same?'Question':null
 if(!same)r.passageOffset=0
 r.feedback=null;r.pick=[];r.time=0;r.slot=0
 openRun()
}
function summary(){
 const r=state.run,score=r.done.filter(t=>t.hit).length,ms=r.done.reduce((n,t)=>n+t.ms,0)
 root.innerHTML=`<main class="session"><section class="panel summary"><img src="./cat.svg" width="76" alt="">${r.done.every(o=>get(o.id).kind)&&r.ids.length===3?'<div class="stars" aria-hidden="true">'+list(3,i=>'<span class="'+(i<score?'earned':'')+'">★</span>').join('')+'</div>':''}<p>${esc(r.title)} complete</p><h1>${score} / ${r.ids.length}</h1><div class="tally">${pct(score,r.ids.length)} correct · ${clock(ms)} total</div>
 <div class="results">${r.done.map((o,i)=>`<div><b class="${o.hit?'positive':'negative'}">${ico(o.hit?'check':'close',18)}</b><span>${esc(get(o.id).topic)}</span><small>${clock(o.ms)}</small></div>`).join('')}</div>
 <div class="endbuttons">${btn('leave','Done','btn primary')}${score!==r.ids.length?btn('redo','Retry misses'):btn('replay','Play again')}</div></section></main>`
 window.scrollTo(0,0)
}
function actInGame(key,v){
 const r=state.run
 if(key==='context'){
   if(v==='Question')r.passageOffset=window.scrollY
   r.view=v;persist();showRun()
   window.scrollTo(0,v==='Question'?0:(r.passageOffset||0));return
 }
 if(key==='pause'||key==='leave')return leaveRun()
 if(key==='redo')return begin('Retry',r.done.filter(t=>!t.hit).map(o=>o.id))
 if(key==='replay')return begin(r.title,r.ids,r.day)
 if(key==='next')return advance()
 if(key==='check'||key==='skip')return evaluate(key==='skip')
 if(finished()||r.feedback)return
 const q=current(),b=q.kind?board(q):null,p=r.pick,i=Number(v)
 if(key==='tagGuess')r.guess=!r.guess
 if(key==='option')r.pick=[i]
 if(key==='pair')r.slot=i
 if(key==='meaning'){
  const old=p.indexOf(i)
  if(old!==-1)p[old]=null
  p[r.slot]=i
  const next=b.choices.findIndex((_,j)=>p[j]==null)
  r.slot=next<0?r.slot:next
 }
 if(key==='seat'){r.slot=i;p[i]=null}
 if(key==='cat'){
  const c=b.choices[i],old=p.indexOf(c)
  if(old!==-1)p[old]=null
  p[r.slot]=c
  const next=b.choices.findIndex((_,j)=>p[j]==null)
  r.slot=next<0?r.slot:next
 }
 if(key==='stack'){
  if(p.includes(i))p.splice(p.indexOf(i),1)
  else p.push(i)
 }
 if(key==='unpick')p.splice(i,1)
 if(key==='key'&&p.length<b.answer.length)p.push(b.choices[i])
 persist();showRun()
}
function backup(){
 const blob=new Blob([JSON.stringify({format:2,wordRoots:state.wordRoots,academy:state.academy,air:state.air,hist:state.hist,days:state.days,bookmarks:state.bookmarks,sprints:state.sprints})],{type:'application/json'})
 const a=document.createElement('a');a.download='Catos-'+today()+'.json';a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
async function importProgress(file){
 if(!file)return
 try{
  if(file.size>4000000)throw Error()
  const v=JSON.parse(await file.text())
  const count=n=>Number.isSafeInteger(n)&&n>=0
  const date=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)
  const known=id=>typeof id==='string'&&(Object.hasOwn(questions,id)||Object.hasOwn(puzzles,id))
  if(![1,2].includes(v.format)||!Array.isArray(v.bookmarks)||!v.bookmarks.every(known)||![v.days,v.sprints,v.hist].every(x=>x&&typeof x==='object'&&!Array.isArray(x)))throw Error()
  for(const [k,h] of Object.entries(v.hist))if(!known(k)||![h.n,h.hits,h.last,h.ms,h.stage].every(count)||h.hits>h.n||h.stage>5||typeof h.miss!=='boolean'||!date(h.due))throw Error()
  for(const obj of [v.days,v.sprints])for(const [k,n] of Object.entries(obj))if(!date(k)||!count(n))throw Error()
  const safeAir=restoreAir(v.air)
  confirmAction('Import progress?','This replaces your current progress and any paused session.','Import',()=>{
    state={sound:state.sound,run:null,hist:v.hist,days:v.days,bookmarks:[...new Set(v.bookmarks)],sprints:v.sprints,air:safeAir,wordRoots:typeof RootQuest!=='undefined'?RootQuest.validate(v.wordRoots):{},academy:Academy.validate(v.academy)}
    persist();render();notify('Progress imported')
  })
 }catch{notify('Select a valid Catos Arcade progress file.')}
}
function handle(action){
 const [key,...rest]=action.split(':'),v=rest.join(':')
 if(key==='root')return RootQuest.action(v)
 if(key==='learn')return Academy.action(v)
 if(key==='confirm'||key==='cancel'){
  const fn=waitToStart;waitToStart=null;modal.close()
  if(key==='confirm')fn?.()
  return
 }
 if(key==='bookmark'){
  if(state.bookmarks.includes(v))state.bookmarks=state.bookmarks.filter(x=>x!==v)
  else state.bookmarks.push(v)
  queueSync();notify(state.bookmarks.includes(v)?'Saved to Review':'Bookmark removed')
  persist();return render()
 }
 if(page==='test')return testAction(key,v)
 if(page==='play')return actInGame(key,v)
 if(['airTab','section','mock','challenge','smart','reported','risk','showReport','analyse','errors','allReports','signup','connect','disconnect','pull','deviceReview','deviceSaved'].includes(key))return airAction(key,v)
 switch(key){
  case 'nav':page=v;search='';if(v==='air'){reportId=null;reviewIndex=-1;filterErrors='All';airTab='Train'}return render(true)
  case 'sound':state.sound=!state.sound;persist();sound();notify(state.sound?'Sound on':'Sound off');break
  case 'filter':filter=v;break
  case 'subject':subject=v;search='';break
  case 'size':practiceSize=Number(v);break
  case 'mode':practiceMode=v;break
  case 'review':reviewMode=v;break
  case 'retry':return begin(reviewMode,reviewIds(reviewMode).slice(0,10))
  case 'single':return begin('Review',[v])
  case 'again':practiceMode='Mixed';return topicRound(v)
  case 'topic':return topicRound(v)
  case 'resume':return openRun()
  case 'game':return gameRound(v)
  case 'daily':return daily()
  case 'backup':return backup()
  case 'restore':return $('#upload').click()
 }
 render()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-do]')
 if(!b||b.disabled)return
 const key=b.dataset.do,keyboard=e.detail===0
 handle(key)
 if(keyboard&&!modal.open){
  const focus=Array.from(root.querySelectorAll('button:not(:disabled)')).find(b=>b.dataset.do===key)||$('.actions .primary')||$('main button')
  focus?.focus({preventScroll:true})
 }
})
document.addEventListener('input',e=>{
 if(e.target.id==='find'){search=e.target.value;$('#topics').innerHTML=practiceList()}
 if(e.target.id==='upload')importProgress(e.target.files[0])
})
document.addEventListener('keydown',e=>{
 if(page!=='play'||modal.open||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return
 if(e.key==='Escape'){leaveRun();return}
 if(finished())return
 const q=current()
 if($('.withText.seeText')&&matchMedia('(max-width:870px)').matches)return
 if(!q.kind&&!state.run.feedback&&/^[1-5]$/.test(e.key)&&+e.key<=q.choices.length){e.preventDefault();actInGame('option',+e.key-1)}
 if(e.key==='Enter'&&!e.target.closest('button')){e.preventDefault();state.run.feedback?advance():evaluate()}
})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){collect();persist()}else startTimer()
})
window.addEventListener('pagehide',()=>{collect();persist()})
window.addEventListener('pageshow',()=>{if(!tick)startTimer()})
setInterval(()=>{const t=$('#timer');if(t&&tick)t.textContent=clock(state.run.time+Date.now()-tick)},500)
airInit()
if(!state.air.attempt&&(edition!=='Catos Web'||window.location?.hash==='#air')){page='air'}
if(!state.air.attempt&&state.run&&finished()){page='play'}
setInterval(tickExam,500)
document.addEventListener('visibilitychange',()=>{if(page==='test'){examTime();persist();tickExam()}})
window.addEventListener('pagehide',()=>{if(page==='test'){examTime();persist()}})
document.addEventListener('keydown',e=>{
 if(page!=='test'||modal.open||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
 if(/^[1-5]$/.test(e.key)&&!examJump)testAction('select',Number(e.key)-1)
 if(e.key==='Escape')testAction('palette')
})
if(typeof Academy!=="undefined")Academy.init()
if(typeof RootQuest!=="undefined")RootQuest.init()
render()

resumeSync()
window.airBack=()=>{
 if(page==='roots')return RootQuest.back()
 if(page==="learn")return Academy.back()
 if(modal.open){modal.close();return true}
 if(page==='test'){if(examJump){examJump=false;render(true)}else{notify('Test saved. The timer keeps running.');examTime();persist();return false}return true}
 if(page==='play'){leaveRun();return true}
 if(page==='air'&&reportId){reportId=null;render(true);return true}
 return false
}
