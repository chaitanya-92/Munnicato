'use strict'
const RootQuest=(()=>{
 const {families,exam}=RootDeck,all=[...families,...exam],byId=new Map(all.map(x=>[x.id,x]))
 const B=(key,text,css='btn',attrs='')=>btn('root:'+key,text,css,attrs)
 const pic=x=>`<span class="rq-icon" aria-hidden="true">${x.pic}</span>`
 const names={mixed:'Mixed round',spot:'Spot the root',decode:'Decode the word',pair:'Word families',cet:'CET word challenge',due:'Recall queue',retry:'Second chance',practice:'Card practice'}
 const days=[1,3,7,14,30]
 let screen='hub',parent='arcade',r=null,search='',filter='All',card=0,flipped=false,origin='hub'
 function validate(data){
  const out={}
  if(!data||typeof data!=='object')return out
  for(const {id} of all){
   const t=data[id]
   if(!t||![t.n,t.ok,t.stage,t.at].every(n=>Number.isSafeInteger(n)&&n>=0)||t.ok>t.n||t.stage>5||typeof t.due!=='string'||!/^\d{4}-\d\d-\d\d$/.test(t.due))continue
   out[id]={stage:t.stage,at:t.at,n:t.n,ok:t.ok,due:t.due,miss:!!t.miss}
  }
  return out
 }
 function record(x){
  let t=state.wordRoots?.[x.id]
  for(const row of remoteRows){
   const y=row.data?.wordRoots?.[x.id]
   if(y&&(!t||y.at>t.at))t=y
  }
  return t||{stage:0,n:0,ok:0,at:0,miss:false,due:''}
 }
 const due=x=>record(x).n>0&&record(x).due<=today()
 const rank=x=>record(x).miss?0:due(x)?1:!record(x).n?2:3
 const progress=()=>families.filter(x=>record(x).n).length
 const tagged=(word,x)=>{
  const part=[...x.parts].reverse().find(p=>word.includes(p))
  return word.replace(part,`<mark>${part}</mark>`)
 }
 const stamps=x=>`<span class="rq-tag">${x.year} · Slot ${x.slot} · Q${x.num}</span>`
 const source=x=>`<a href="${x.url}" rel="noopener noreferrer" target="_blank">CETKing · ${esc(x.label)} ↗</a>`
 function banner(){
  return `<section class="lm-door rq-door"><div class="lm-door-left"><span class="lm-icon">${ico('search')}</span><div><h3>Root Quest</h3><p>VARC · ${progress()} / ${families.length} roots tried</p></div></div>${B('open','Play roots','btn primary')}</section>`
 }
 function plant(){
  return `<svg class="rq-plant" aria-hidden="true" viewBox="0 0 130 119" shape-rendering="crispEdges">
  <path fill="#82c5ab" d="M16 106h99v7H16z"/>
  <g stroke="#211e2d" stroke-width="3.6" stroke-linejoin="round">
   <path d="M69 65V30M68 42l19-15M68 35L46 16" fill="none"/>
   <path d="M64 32H45v-4h-8v-5h-4v-9h-4V7h18v3h8v5h5v6h4z" fill="#57cc84"/>
   <path d="M75 35V23h5v-7h9v-4h17v11h-5v7h-9v5z" fill="#33b279"/>
   <path fill="#ffca4b" d="M19 33l4 9 9 4-9 3-4 10-4-10-9-3 9-4zM108 61l3 7 8 3-8 3-3 7-3-7-7-3 7-3z"/>
   <path fill="#ff9b78" d="M34 76h63v12h-6v13h-5v7H44v-7h-5V88h-5z"/>
   <path d="M40 88h51"/>
   <path stroke="#fff2c9" fill="none" d="M48 94v6h6"/>
  </g><image href="./cat.svg" width="63" height="57" x="34" y="33"/>
  </svg>`
 }
 function hub(){
  const total=Academy.totals(),count=all.filter(due).length,seen=progress(),t=all.map(record)
  const option=(key,icon,title,sub)=>B(key,`<span class="rq-symbol">${ico(icon,22)}</span><span><strong>${title}</strong><small>${sub}</small></span><b aria-hidden="true">›</b>`,'rq-mode')
  return `<section class="rq-lead"><div class="eyebrow">${ico('bolt',18)} VARC · VOCABULARY</div>
    <h1>Root Quest</h1><p>Find the clue inside a word.</p>${plant()}
    ${B('start/mixed',ico('play',16)+'Play 5 questions','btn primary')}
   </section>
   <div class="rq-stats"><div><strong>${seen} / ${families.length}</strong>Roots tried</div><div><strong>${pct(t.reduce((s,x)=>s+x.ok,0),t.reduce((s,x)=>s+x.n,0))}</strong>Unassisted</div><div><strong>${clock(total.ms[2])}</strong>VARC today</div></div>
   ${count?B('start/due',ico('review',17)+' Review due ('+count+')','btn rq-due'):''}
   <div class="rq-row"><h2>Learn the roots</h2>${B('library','View all '+families.length+' →','link')}</div>
   <div class="rq-strip">${families.slice(0,5).map(x=>B('card/'+x.i,pic(x)+`<b>${x.parts.at(-1)}</b><small>${x.meaning}</small>`,'rq-mini')).join('')}</div>
   <h2>Choose a game</h2>
   <div class="rq-options">${option('start/spot','search','Spot the root','Find the part that carries the clue')+option('start/decode','book','Decode the word','Work out an unfamiliar meaning')+option('start/pair','target','Word families','Find a related word')+option('start/cet','bolt','CET word challenge','20 PYQ words · 2023–26')}</div>
   <p class="rq-note">Each round counts towards your ${total.targets[2]/60000}-minute VARC goal. CET rounds use new questions built around vocabulary reported by <a href="https://cetking.com/vocab/" target="_blank" rel="noopener noreferrer">CETKing ↗</a>. Source details appear with each solution.</p>`
 }
 function libraryList(){
  const items=families.filter(x=>(filter==='All'||filter===x.lang||filter==='Due'&&due(x))&&[x.forms,x.meaning,...x.words.flat()].join(' ').toLowerCase().includes(search.trim().toLowerCase()))
  return items.map(x=>B('card/'+x.i,`${pic(x)}<span><strong>${x.forms}</strong><small>${x.meaning}</small></span>${due(x)?'<b>↻</b>':''}`,'rq-family')).join('')||'<p class="rq-empty">No matching roots. Try another word or filter.</p>'
 }
 function library(){
  return `<h1>Root library</h1><p>Choose a card and say its meaning before you flip it.</p>
   <input type="search" autocomplete="off" aria-label="Find a root, meaning or word" id="rq-search" placeholder="Try time, photo or anachronism" value="${esc(search)}">
   <div class="rq-filters">${['All','Greek','Latin','Due'].map(k=>B('filter/'+k,k,'lm-choice','aria-pressed="'+(filter===k)+'"')).join('')}</div>
   <div class="rq-grid" id="rq-results">${libraryList()}</div>`
 }
 const examples=x=>x.words.map(([w,d])=>`<div class="rq-example"><b>${tagged(w,x)}</b> · ${d}</div>`).join('')
 function flash(){
  const x=families[card],rec=record(x)
  const notes={aqu:'Greek hydr- also means water. Think of hydrate.',hydr:'Compare Latin aqu- in aquarium.',chron:'Chrono- loses the final o in words like chronic.',mis:'In misunderstand, English mis- means wrongly. Check the word before using this Greek clue.',phil:'At the end of bibliophile, -phile means a lover of something.',phon:'The form -phony also appears in symphony.',logy:'The subject of study usually comes first. Separate bio from -logy.',pac:'Picture a dove of peace to remember pacify.',jur:'Think of a judge deciding what is lawful.'}
  return `<div class="rq-row"><h2>${x.lang} · ${card+1} / ${families.length}</h2><span>${rec.stage} / 5 recalls</span></div>
  <article class="rq-flash ${flipped?'flipped':''}">
  <div class="rq-tag">What does this part mean?</div><h1>${x.forms}</h1>
  ${flipped?`<div class="rq-answer">${pic(x)} ${x.meaning}</div>${examples(x)}<p>${notes[x.id]||'Picture '+x.words[0][0]+'. Say the shared meaning, then use '+x.words[1][0]+' in a sentence.'}</p>`:`<p>${x.words.map(([w])=>w).join(' · ')}</p>`}
  ${B('flip',flipped?'Hide meaning':'Flip card','btn '+(flipped?'':'primary'))}
  </article><div class="rq-row">${B('prev','← Prev','btn small')+B('quiz','Test me','btn primary')+B('nextCard','Next →','btn small')}</div>
  ${B('library','Browse all roots','link')}`
 }
 function question(x,kind='',which=0){
  if(x.src)return {x,kind:'cet',title:x.src==='F'?'Fill the blank':x.word,prompt:x.prompt+((x.src==='W'||x.src==='R')&&!x.prompt.includes('?')?' Choose the closest meaning of “'+x.word+'”.':''),choices:shuffle(x.choices),answer:x.choices[0],hint:x.hint}
  const [word,def]=x.words[which%2],other=x.words[1-which%2][0],distractors=shuffle(families.filter(y=>y!==x&&!y.parts.some(p=>word.includes(p)||other.includes(p))&&y.meaning!==x.meaning))
  let title=word,prompt,answer,wrong,hint
  if(kind==='spot'){
   prompt=`Which part of this word points to “${x.meaning}”?`
   answer=[...x.parts].reverse().find(p=>word.includes(p))
   const spans=[]
   for(let len=Math.max(2,answer.length-1);len<=answer.length+1;len++)for(let i=0;i+len<=word.length;i++){
    const s=word.slice(i,i+len)
    if(!x.parts.some(p=>p.includes(s)||s.includes(p))&&!spans.includes(s))spans.push(s)
   }
   wrong=shuffle([...shuffle(spans.filter(y=>y.length===answer.length)),...shuffle(spans.filter(y=>y.length!==answer.length)),...distractors.map(y=>y.parts[0])].slice(0,3))
   hint='Compare the letters shared with '+other+'. Look for the part that carries the idea of '+x.meaning+'.'
  }else if(kind==='pair'){
   title=other
   prompt=`Which word shares its ${x.lang} root for “${x.meaning}”?`
   answer=word
   wrong=distractors.map(y=>y.words[1][0]).filter(w=>!x.parts.some(p=>w.includes(p)))
   hint=other+' means '+x.words[1-which%2][1]+'. Look for '+x.forms+'.'
  }else if(kind==='decode'){
   prompt='What is the closest meaning of this word?'
   answer=def
   wrong=distractors.map(y=>y.words[which%2][1])
   hint=x.forms+' means '+x.meaning+'. Think of '+other+'.'
  }else{
   kind='sense';title=x.forms
   prompt=`What does this ${x.lang} word part mean?`
   answer=x.meaning
   wrong=distractors.map(y=>y.meaning)
   hint='Try saying '+other+' and '+word+' aloud. What idea links them?'
  }
  const choices=shuffle([answer,...[...new Set(wrong)].filter(w=>w!==answer).slice(0,3)])
  return {x,kind,title,prompt,answer,choices,hint}
 }
 function start(mode,items){
  let pool=mode==='cet'?exam:mode==='due'?all.filter(due):families
  if(!items){
   pool=shuffle(pool).sort((a,b)=>rank(a)-rank(b)||record(a).at-record(b).at)
   if(mode==='mixed'&&!progress())pool=shuffle(families.slice(0,10))
   items=pool.slice(0,5)
  }
  if(!items.length)return
  const pattern=['sense','spot','decode','pair','decode']
  r={mode,qs:items.map((x,i)=>question(x,['spot','decode','pair'].includes(mode)?mode:mode==='practice'||mode==='retry'||mode==='due'?pattern[record(x).n%5]:pattern[i%5],record(x).n+(i>1?1:0))),pos:0,correct:0,missed:[],elapsed:0,points:0}
  screen='game';next()
 }
 function next(){Object.assign(r,{hint:false,pick:null,time:0,last:document.hidden?0:Date.now()})}
 function tick(){
  if(screen!=='game'||!r||r.pick!==null||!r.last)return
  r.time+=Math.max(0,Math.min(45000,Date.now()-r.last))
  r.last=0
 }
 function answer(i){
  if(screen!=='game'||r.pick!==null)return
  const q=r.qs[r.pos],x=q.x
  if(!Number.isInteger(i)||q.choices[i]==null)return
  tick();r.pick=i
  const hit=q.choices[i]===q.answer,clean=hit&&!r.hint
  const t=record(x),grow=!t.n||due(x),stage=clean?Math.min(5,t.stage+Number(grow)):0
  const date=!clean?today():grow?today(days[stage-1]):t.due
  state.wordRoots[x.id]={at:Date.now(),stage,n:t.n+1,ok:t.ok+Number(clean),miss:!clean,due:date}
  r.correct+=Number(hit);r.points+=clean?10:hit?5:0
  if(!clean)r.missed.push(x)
  r.elapsed+=r.time
  const plan=state.academy.days
  const day=plan[today()]??=[0,0,0,0]
  day[2]=Math.min(86400000,day[2]+r.time)
  for(const d of Object.keys(plan).sort().slice(0,-31))delete plan[d]
  state.days[today()]=(state.days[today()]||0)+1
  persist();queueSync();sound(hit)
  if(clean)celebrate()
 }
 function game(){
  const q=r.qs[r.pos],x=q.x,done=r.pick!==null,hit=done&&q.choices[r.pick]===q.answer
  const header=x.src?stamps(x):{sense:'Root meaning',decode:'Decode the word',pair:'Word families',spot:'Spot the root'}[q.kind]
  const explanation=x.src?`<p>${x.why}</p><small>Adapted practice · ${source(x)}</small>`:`<p>${x.pic} <b>${x.forms}</b> means <b>${x.meaning}</b> in ${x.lang}.</p>${examples(x)}`
  return `<div class="rq-row"><b>${r.pos+1} / ${r.qs.length}</b><span class="rq-track">${r.qs.map((_,i)=>'<i class="'+(i<=r.pos?'on':'')+'"></i>').join('')}</span><b>${r.points} pts</b></div>
  <section class="rq-quiz"><div class="rq-tag">${header}</div><h1>${q.title}</h1><p>${q.prompt}</p></section>
  <div class="rq-answers ${q.kind==='spot'||q.kind==='sense'?'short':''}">${q.choices.map((c,i)=>{
   const right=done&&c===q.answer,wrong=done&&!hit&&i===r.pick
   return B('pick/'+i,`<b>${right?'✓':wrong?'×':letter(i)}</b><span>${c}</span>`,'rq-choice'+(right?' yes':wrong?' no':''),done?'disabled':'')
  }).join('')}</div>
  ${done?`<section role="status" class="rq-feedback ${hit?'ok':''}"><h3>${hit?(r.hint?'Right with a hint · +5':'Correct · +10'):'Answer · '+q.answer}</h3>${explanation}
  <div class="rq-row rq-actions"><small>${hit&&!r.hint?'Recall '+(record(x).due===today(1)?'tomorrow':record(x).due):'In your retry queue'}</small>${B('next',r.pos+1===r.qs.length?'Results →':'Next →','btn primary')}</div></section>`:r.hint?`<div role="status" class="rq-clue">${q.hint}</div>`:B('hint','Show hint · −5 pts','link rq-hint')}`
 }
 function result(){
  const retry=r.missed.length
  return `<section class="rq-finish"><div class="rq-tag">${names[r.mode]} · Complete</div><h1>${r.correct} / ${r.qs.length} correct</h1>
  <p>${r.points} points · ${clock(r.elapsed)} added to VARC</p></section>
  <h2>${retry?'Try these again':'Round recap'}</h2>
  ${r.qs.filter(q=>!retry||r.missed.includes(q.x)).map(({x})=>`<div class="rq-recap"><b>${x.src?x.word:x.forms}</b> · ${x.src?(x.src==='F'?x.why:x.choices[0]):x.meaning+' · '+x.words[1][0]}</div>`).join('')}
  <p class="rq-note">${retry?'Try the missed and hinted cards without help.':'Clean recalls return after 1, 3, 7, 14 and 30 days. Early practice keeps the review date.'}</p>
  <div class="rq-row">${B('home','Root Quest')+B(retry?'retry':'start/'+(['due','retry','practice'].includes(r.mode)?'mixed':r.mode),retry?'Retry '+retry:'Play again','btn primary')}</div>`
 }
 function draw(top=true){
  const title=screen==='hub'?'Back to '+(parent==='learn'?'Learn':labels[parent]||'Arcade'):screen==='card'&&origin==='library'?'Root library':'Root Quest'
  root.innerHTML=`<main class="rq rq-${screen}"><div class="rq-row rq-nav">${B('back','← '+title,'link')}<span>${screen==='game'?names[r.mode]:'CATOS / VARC'}</span></div>${({hub,library,card:flash,game,result})[screen]()}</main>`
  if(top)window.scrollTo(0,0)
  if(screen==='game'&&(r.pick!==null||r.hint))$('.rq-feedback,.rq-clue')?.scrollIntoView({block:'nearest'})
 }
 function back(){
  if(screen==='hub'){
   page=parent
   if(window.location?.hash==='#roots'&&window.history)try{window.history.replaceState(null,'',window.location.pathname+window.location.search)}catch{}
   render(true)
  }else{screen=screen==='card'?origin:'hub';r=null;draw()}
  return true
 }
 function action(v){
  const [cmd,arg]=v.split('/')
  if(cmd==='open'){parent=page;page='roots';screen='hub'}
  else if(page!=='roots')return
  else if(cmd==='back')return back()
  else if(cmd==='home'){screen='hub';r=null}
  else if(cmd==='library'){screen='library'}
  else if(cmd==='filter'){filter=arg}
  else if(cmd==='card'){origin=screen;screen='card';card=+arg;flipped=false}
  else if(cmd==='flip'){flipped=!flipped}
  else if(cmd==='nextCard'||cmd==='prev'){card=(card+families.length+(cmd==='prev'?-1:1))%families.length;flipped=false}
  else if(cmd==='quiz')start('practice',[families[card]])
  else if(cmd==='start')start(arg)
  else if(cmd==='retry'&&screen==='result')start('retry',r.missed)
  else if(screen!=='game')return
  else if(cmd==='hint'&&r.pick===null){r.hint=true}
  else if(cmd==='pick')answer(+arg)
  else if(cmd==='next'&&r.pick!==null){
   if(++r.pos===r.qs.length)screen='result'
   else next()
  }
  draw(!['pick','hint','flip','filter'].includes(cmd))
 }
 function init(){
  state.wordRoots=validate(state.wordRoots)
  if(window.location?.hash==='#roots'&&!state.air.attempt){parent=page==='play'?'arcade':page;page='roots'}
  document.addEventListener('input',e=>{
   if(e.target.id==='rq-search'){search=e.target.value;$('#rq-results').innerHTML=libraryList()}
  })
  const resume=()=>{if(!document.hidden&&screen==='game'&&r&&r.pick===null)r.last=Date.now()}
  document.addEventListener('visibilitychange',()=>document.hidden?tick():resume())
  window.addEventListener('pagehide',tick);window.addEventListener('pageshow',resume)
  document.addEventListener('keydown',e=>{
   if(page!=='roots'||modal.open||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==='INPUT')return
   if(e.key==='Escape')return back()
   if(screen!=='game')return
   if(/^[1-5]$/.test(e.key)&&r.pick===null)action('pick/'+(+e.key-1))
   if(e.key==='Enter'&&r.pick!==null&&e.target.tagName!=='A'&&!e.target.closest?.('button')){e.preventDefault();action('next')}
  })
 }
 return {init,action,back,draw,validate,banner,question,record}
})()
