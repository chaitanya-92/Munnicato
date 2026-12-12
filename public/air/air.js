const sourceLinks=["https://cetking.com/mba-cet-2026-slot-1-q101-what-is-the-value-of-37/","https://cetking.com/mba-cet-2026-slot-2-q173-this-passage-consists-of-jumbled-up/","https://cetking.com/mba-cet-2026-slot-3-q2-olpa-qlra-slta-wlxa-fill-the/","https://cetking.com/mba-cet-2026-slot-4-q101-if-a-b-2-3-and/","https://cetking.com/mba-cet-2026-slot-5-q1-find-the-missing-number-in-the/","https://cetking.com/mba-cet-2026-attempt-2-slot-1-q171-in-the-following-question-choose-the/","https://cetking.com/mba-cet-2026-attempt-2-slot-2-q76-in-these-items-identify-which-of/","https://cetking.com/mba-cet-2026-slot-1-q102-the-number-63-42-0-is/","https://cetking.com/mba-cet-2026-slot-2-q1-select-the-option-that-is-related/","https://cetking.com/mba-cet-2026-slot-3-q156-biology-is-the-study-of/"];

const sectionInfo={LR:['Logical reasoning',60,45],AR:['Abstract reasoning',10,6],QA:['Quantitative aptitude',40,39],VARC:['Verbal & reading',40,25]}
const allSections=Object.keys(sectionInfo)
const extraRounds=[
 ['Grammar Error Hunt','Grammar & tenses','Find the grammatically sound edit.'],
 ['Vocabulary Battle','Vocabulary & word usage','Find the precise meaning under pressure.'],
 ['Para Jumble Race','Para jumbles','Choose the most coherent order.'],
 ['RC Speed Reading','Reading comprehension','Read one passage and defend each choice.'],
 ['Sentence Repair','Sentence correction','Repair the sentence without changing its meaning.'],
 ['Cloze Test Challenge','Cloze test','Restore the missing words in context.'],
 ['Inference Detective','Critical reading','Separate evidence from assumptions.'],
 ['Synonym & Antonym Duel','Vocabulary & word usage','Spot a synonym or its opposite.'],
 ['Odd Sentence Elimination','Odd sentence out','Find the sentence that breaks the argument.'],
 ['Paragraph Completion','Paragraph completion','Supply the missing link.'],
 ['Syllogism Arena','Syllogism','Decide which conclusions must follow.'],
 ['Seating Simulator','Seating Arrangements','Solve a row or table from connected clues.'],
 ['Puzzle Escape','Puzzles','Resolve the clues and unlock the set.'],
 ['Direction Maze','Direction Sense','Find the destination from the turns.'],
 ['Family Tree','Blood Relations','Work out the family relationship.'],
 ['Machine Input-Output','Machine Input-Output','Predict each step of the machine.'],
 ['Continuous Pattern Series','Continuous pattern series','Fill the missing letters of a repeating block.'],
 ['Coding-Decoding Battle','Coding-Decoding','Identify the transformation.'],
 ['Critical Reasoning Court','Critical Reasoning','Test arguments against the evidence.'],
 ['Ranking Challenge','Ranking and Ordering','Track positions before and after swaps.']
]
const companion=[
 ['Slot 1 · Q101','QA','Averages',0,'Pair the first and last terms. There are 25 equal pairs, each worth 123.'],
 ['Slot 2 · Q173','VARC','Paragraph order',2,'First introduce the location. The next fragment has a pointing word referring back to that location.'],
 ['Slot 3 · Q2','LR','Letter series',1,'Track columns independently. Advance only columns one and three by two alphabet positions each time.'],
 ['Slot 4 · Q101','QA','Ratios',1,'Use a common middle term of 12. Scale each ratio before comparing the outside terms.'],
 ['Slot 5 · Q1','LR','Number series',4,'The magnitude of each change is the next odd integer. Alternate the sign, starting positive.'],
 ['Attempt 2 · Slot 1 · Q171','VARC','Vocabulary',3,'The verb implies actively helping something develop. Simply preventing damage does less.'],
 ['Attempt 2 · Slot 2 · Q76','AR','Figure completion',3,'Match the boundary of the missing region, checking both orientation and the continuation of the contour.'],
 ['Slot 1 · Q102','QA','Divisibility',3,'The final zero takes care of divisibility by five. Check digit sums for divisibility by three and enforce the digit order.'],
 ['Slot 2 · Q1','LR','Verbal analogy',2,'Match a process to the object it gradually damages.'],
 ['Slot 3 · Q156','VARC','Word usage',2,'The Greek root bio refers to living things.']
]
const reservedIds=new Set(),papers=[],allUnits=[],practiceUnits=[]
let airTab='Train',reportId=null,reviewIndex=-1,filterErrors='All',examClock=0,examView='Question',examJump=false,airTimer=0,remoteRows=[],syncInfo='Local only',syncUser=null,rankData={},syncBusy=false
const conceptScore=id=>{const h=recent(id);return h.n?(h.hits/h.n)*100:50}
function pace(q){
 if(q.unit?.context)return q.group==='QA'?58:q.group==='VARC'?53:55
 if(q.kind)return 75
 if(q.group==='QA')return 60
 if(q.group==='AR')return 36
 if(q.group==='VARC')return /Vocabulary|Grammar/.test(q.topic)?25:42
 return /Analogy|Alphabet|Classification/.test(q.topic)?28:45
}
function airInit(){
 state.air=Object.assign({reports:[],logs:[],source:{},best:{},attempt:null},state.air||{})
 allUnits.push(...BANK,...extraBank())
 const pool={}
 for(const u of allUnits){
  ;(pool[u.topic]??=[]).push(u)
  for(const q of u.qs)questions[q.id]={...q,unit:u,topic:u.topic,group:u.group}
 }
 const rng=seeded('catos-air-cet-2027-v1')
 for(const t in pool)pool[t]=shuffle(pool[t],rng)
 for(let m=0;m<8;m++){
  const paper={}
  for(const group of allSections){
   let units=[],remaining=sectionInfo[group][1]
   function take(u){
    if(!u||u.qs.length>remaining||reservedIds.has(u.qs[0].id))return false
    units.push(u);remaining-=u.qs.length;u.qs.forEach(q=>reservedIds.add(q.id));return true
   }
   function topic(t,num=1,sets=false){
    for(const u of pool[t]||[])if((!!u.context)===sets&&take(u)&&--num===0)break
   }
   if(group==='QA'){
    allUnits.filter(u=>u.group==='QA'&&u.qs[0].id.startsWith('math-'+m+'-')).forEach(take)
   }else if(group==='AR'){
    for(const t of ['Pattern evolution','Figure analogy','Matrix master','Mirror maze','Water reflection'])topic(t,2)
   }else if(group==='VARC'){
    topic('Reading comprehension',2,true)
    for(const [t,n] of [['Grammar & tenses',3],['Sentence correction',4],['Vocabulary & word usage',6],['Critical reading',3],['Odd sentence out',3],['Paragraph completion',3],['Fill in the blanks',4],['Paragraph summary',4]])topic(t,n)
    topic('Vocabulary & word usage',remaining||1)
   }else{
    const setTopics=['Seating Arrangements','Puzzles','Venn Diagrams','Coding-Decoding','Games and Tournaments']
    for(const t of [setTopics[m%5],setTopics[(m+1)%5],setTopics[(m+3)%5]])if(pool[t].filter(u=>u.context&&!reservedIds.has(u.qs[0].id)).length>1)topic(t,1,true)
    const keep=new Set(['Direction Sense','Mathematical Operations','Para jumbles','Cloze test','Puzzles','Seating Arrangements'])
    for(const t of shuffle(Object.keys(pool).filter(t=>pool[t][0].group==='LR'&&!keep.has(t)),rng)){
      const available=pool[t].filter(u=>!u.context&&!reservedIds.has(u.qs[0].id))
      const n=Math.min(3,Math.floor(available.length/(10-m)))
      if(n)topic(t,n)
    }
    topic('Analogy',4)
    topic('Series',remaining||1)
   }
   if(remaining)throw Error('Incomplete paper '+m+' '+group+' '+remaining)
   paper[group]=shuffle(units,rng).flatMap(u=>u.qs.map(q=>q.id))
  }
  papers.push(paper)
 }
 for(const t of Object.keys(topics))delete topics[t]
 for(const u of allUnits)if(!reservedIds.has(u.qs[0].id)){
  practiceUnits.push(u)
  ;(topics[u.topic]??=[]).push(u)
 }
 for(const [slot,group,topic,correct,explanation] of companion){
  const id='reported-'+companion.findIndex(c=>c[0]===slot)
  const q={id,prompt:`Read the question in Cetking’s 2026 ${slot} listing. Return here and record the answer you chose.`,choices:[...'ABCDE'].map(l=>'Option '+l),correct,explanation,group,topic,external:sourceLinks[Number(id.split('-')[1])]}
  q.unit={id,topic,group,qs:[q]};questions[id]=q
 }
 if(state.air.attempt)page='test'
}
function remoteSeen(id){return remoteRows.some(x=>x.data?.hist?.[id]?.n||x.data?.taken?.includes(id))}
function seen(id){return !!recent(id).n||remoteSeen(id)||id.startsWith('pj-')&&!!recent('stack_'+stacks.findIndex(s=>s.id===id)).n}
function weak(t){
 const list=state.air.logs.filter(x=>get(x.id)?.topic===t).slice(-25)
 if(!list.length){
  const remote=remoteRows.flatMap(x=>Object.entries(x.data.hist)).filter(([id])=>get(id)?.topic===t)
  if(remote.length){
   const n=remote.reduce((a,[,h])=>a+h.n,0),hit=remote.reduce((a,[,h])=>a+h.hits,0)
   return {cost:Math.round((1-hit/n)*100),n,hit,slow:0,g:0,remote:true}
  }
  return {cost:55,n:0}
 }
 const hit=list.filter(x=>x.hit).length,slow=list.filter(x=>x.slow).length,g=list.filter(x=>x.guess).length
 return {cost:Math.round((100*(list.length-hit)+20*slow+25*g)/list.length),n:list.length,hit,slow,g}
}
function pickRound(units,n,opts={}){
 const rng=opts.seed?seeded(opts.seed):Math.random,selected=[],counts={},scores={}
 let bank=shuffle(units,rng).map(u=>{
  const level=scores[u.topic]??=weak(u.topic)
  const hard=u.qs.some(q=>q.difficulty==='hard'),boost=level.n>=3&&level.hit/level.n>=.8
  const prior=u.qs.some(q=>seen(q.id))
  const revision=prior&&u.qs.some(q=>recent(q.id).miss)
  const score=(opts.fixed?0:(prior?(revision?38:100):0)-level.cost*.6-(hard&&boost?36:0))+rng()*22
  return {u,score}
 })
 while(selected.length<n&&bank.length){
  bank.sort((a,b)=>a.score-b.score+((counts[a.u.topic]||0)-(counts[b.u.topic]||0))*24)
  let i=bank.findIndex(x=>x.u.qs.length<=n-selected.length)
  if(i<0&&selected.length)break
  const u=bank.splice(Math.max(i,0),1)[0].u
  counts[u.topic]=(counts[u.topic]||0)+u.qs.length
  selected.push(...u.qs.map(q=>q.id))
  if(opts.one)break
 }
 return selected
}
function challengeList(){
 const shown=extraRounds.map(([name,topic,help],idx)=>({name,topic,help,idx,g:idx<10?'VARC':'LR'})).filter(x=>filter==='All games'||filter===x.g)
 return `<div class="gamehead"><h2>Timed challenges</h2><span class="caption">${shown.length} games</span></div><div class="topics challenges">${shown.map(({name,topic,help,idx,g})=>{
  const best=state.air.best[idx]
  return btn('challenge:'+idx,`<div class="challengeName"><small>${g} ${best?' · Best '+best+' pts':''}</small><h3>${name}</h3><p>${help}</p></div><span class="play">${ico('play',16)}</span>`,'topic')
 }).join('')}</div>`
}
function challenge(i){
 const [name,topic]=extraRounds[i]
 let list=topics[topic]||[]
 if(i===7)list=list.filter(u=>/opposite|antonym|synonym|meaning|similar|closest/i.test(u.qs[0].prompt))
 if(i===11||i===12)list=list.filter(u=>u.context)
 const one=list.every(u=>u.context)
 const ids=pickRound(list,one?8:5,{one})
 launchExam(name,ids,ids.reduce((t,id)=>t+pace(get(id)),0),{challenge:i})
}
function displayMaterial(q){
 let u=q.unit
 return `${q.external?`<a class="resource" href="${esc(q.external)}" rel="noopener noreferrer" target="_blank">Open the source question</a>`:''}
 ${u.table?`<div class="tablewrap"><table>${u.table.map(row=>`<tr>${row.map(x=>'<td>'+esc(x)+'</td>').join('')}</tr>`).join('')}</table></div>`:''}
 ${q.figures?`<div class="figures col${q.columns}">${q.figures.map(f=>CatosAbstract.svg(f)).join('')}</div>`:''}`
}
const pickText=(q,i)=>q.visualChoices?CatosAbstract.svg(q.visualChoices[i]):esc(q.choices[i])
function reportRef(id){return state.air.reports.find(r=>r.id===id)}
function paperStatus(i){
 const r=state.air.reports.find(r=>r.paper===i)
 if(r)return r.hits+'/150 · Completed'
 if(remoteRows.some(x=>x.data.reports?.some(r=>r.paper===i)))return 'Completed on another device'
 const ids=Object.values(papers[i]).flat()
 return ids.some(seen)?'Some items seen':'Unseen here'
}
function airHome(){
 const a=state.air
 const running=a.attempt
 const info=`<div class="airhead"><div><div class="eyebrow">MAH MBA CET 2027</div><h1>AIR 1 training</h1></div>${btn('airTab:Sync',ico('stats',17)+esc(syncUser?'Connected':'Sync progress'),'btn small')}</div>
 ${tabs(['Train','Mocks','Reports','Papers','Sync'],airTab,'airTab')}`
 const pageFn={Train:trainHome,Mocks:mockHome,Reports:reportHome,Papers:paperHome,Sync:syncHome}[airTab]
 return `<div class="air">${info}${pageFn()}</div>`
}
function trainHome(){
 const logs=state.air.logs
 const priorities=Object.keys(topics).map(t=>[t,weak(t)]).filter(([,h])=>h.n>0).sort((a,b)=>b[1].cost-a[1].cost).slice(0,3)
 return `<div class="banner"><div><div class="eyebrow">${ico('bolt')} ADAPTIVE PRACTICE</div><h2>${priorities[0]?.[1].cost>0?esc(priorities[0][0]):'Find your weak spots'}</h2><p>12 questions across four sections. Accuracy, guesses and pace guide the next set.</p>${btn('smart',ico('play',16)+'Start adaptive set','btn primary')}</div>${art('stack')}</div>
 <div class="gamehead"><h2>Daily section tests</h2><span class="caption">New each day</span></div>
 <div class="topics">${allSections.map(g=>{const [name,n,min]=sectionInfo[g]
 const r=state.air.reports.find(r=>r.day===today()&&r.section===g)
 return btn('section:'+g,`<div><small>${g} · ${min} min</small><h3>${name}</h3><p>${r?'Today’s score '+r.hits+'/'+r.ids.length:n+' questions · Aim for '+n+'/'+n}</p></div><span class="play">${ico('play',16)}</span>`,'topic')}).join('')}</div>
 <p class="note">Section times are practice targets. The full paper has one shared 120-minute clock. The extra five minutes are for review.</p>
 <h2 class="sub">What to practise next</h2>
 ${priorities.length?`<div class="reviewList">${priorities.map(([t,h])=>btn('again:'+t,`<b>${esc(t)}</b><span>${h.hit}/${h.n} correct · ${h.remote?'other devices':h.slow+' slow · '+h.g+' guessed'}</span>`,'resultrow')).join('')}</div>`:'<p>Your latest answers will highlight the topics that need more work.</p>'}
 <p class="note">After three or more attempts with at least 80% accuracy in a topic, adaptive sets prioritise harder items when available. Repeat attempts also count.</p>
 ${btn('nav:arcade','Browse games','btn')} ${btn('airTab:Mocks','Full mocks','btn')}`
}
function mockHome(){
 return `<div class="banner"><div><div class="eyebrow">${ico('clock')} 120 MINUTES</div><h2>Full-length mocks</h2><p>60 LR · 10 Abstract · 40 Quant · 40 VARC. Each correct answer earns one mark. Wrong answers and blanks earn zero.</p></div>${art('cipher')}</div>
 <p class="note">Eight fixed papers have separate question IDs, held out of regular drills. Some use related question templates. “Unseen here” uses available history. Other apps, past study or cleared storage may affect familiarity.</p>
 <div class="topics">${papers.map((p,i)=>btn('mock:'+i,`<div><small>150 questions</small><h3>Mock ${i+1}</h3><p>${paperStatus(i)}</p></div><span class="play">${ico('play',16)}</span>`,'topic')).join('')}</div>
 <p class="note">Custom practice, with difficulty estimates from the bank. The exam pattern follows the <a target="_blank" rel="noopener" href="https://cetcell.mahacet.org/wp-content/uploads/2026/11/Cet_2027_28.pdf#page=2">CET Cell marking scheme</a>. Scores are practice results and cannot predict an exam rank.</p>`
}
function paperHome(){
 return `<h2 class="sub">Source practice</h2>
 <section class="panel"><h3>Official material</h3><p class="note">Use the CET Cell sample questions for style. The older brochure follows a different format. Use the 2027 scheme for timing and section sizes.</p>
 <a class="resource" target="_blank" rel="noopener" href="https://cetcell.mahacet.org/wp-content/uploads/2023/12/MAH-MBA-MMS-CET-2026-Information-Brochure.pdf#page=14">Official samples</a> · <a class="resource" target="_blank" rel="noopener" href="https://cetcell.mahacet.org/wp-content/uploads/2026/11/Cet_2027_28.pdf#page=2">2027 pattern</a></section>
 <h2 class="sub">Reported 2026 questions</h2><p>Open the source, solve the question and record your option here. The keys below were checked against Cetking’s listings. Official response sheets were unavailable for verification.</p>
 <div class="note"><a class="resource" target="_blank" rel="noopener noreferrer" href="https://cetking.com/mba-cet-actual-papers/">Browse the Cetking paper index</a></div>
 <div class="topics">${companion.map(([slot,g,t],i)=>btn('reported:'+i,`<div><small>${g} · ${slot}</small><h3>${t}</h3><p>${recent('reported-'+i).n?'Try again':'View and answer'}</p></div><span class="play">${ico('play',16)}</span>`,'topic')).join('')}</div>`
}


function dailySection(g){
 const n=sectionInfo[g][1],pool=practiceUnits.filter(u=>u.group===g)
 const sel=(l,k,s)=>pickRound(l,k,{fixed:true,seed:today()+g+s})
 let start=[]
 if(g==='QA')start=sel(pool.filter(u=>u.context),12,'di')
 if(g==='VARC')start=sel(pool.filter(u=>u.topic==='Reading comprehension'),10,'rc')
 if(g==='LR')start=sel(pool.filter(u=>u.context),12,'sets')
 const ids=[...start,...sel(pool.filter(u=>!u.context),n-start.length,'single')]
 launchExam(g+' daily test',ids,sectionInfo[g][2]*60,{section:g,day:today()})
}
function launchExam(title,ids,seconds,options={}){
 if(!ids.length)return notify('This set is unavailable.')
 const game=options.challenge!=null
 const message=game?'Earn 100 points per correct answer and up to 50 bonus points for speed. Three consecutive correct answers add a combo bonus.':'Switch questions, flag guesses and mark items for review. Answers and solutions appear after submission.'
 confirmAction(esc(title),`${ids.length} questions · ${clock(seconds*1000)}<br><br>${message}<br><br>The clock keeps running if you close this page. At zero, saved answers are scored automatically.`,'Start now',()=>{
   const a=state.air.attempt={title,ids,seconds,...options,index:0,answers:{},flags:{},guesses:{},times:{},visited:{0:true},start:Date.now(),deadline:Date.now()+seconds*1000}
   page='test';examClock=a.start;examView='Question';examJump=false
   persist();render(true)
 })
}
function remain(a){return Math.max(0,a.deadline-Date.now())}
function examTime(){
 const a=state.air.attempt
 if(!a)return
 const now=Math.min(a.deadline,Date.now())
 if(examClock)a.times[a.index]=(a.times[a.index]||0)+Math.max(0,now-examClock)
 examClock=now
}
function tickExam(){
 const a=state.air.attempt
 if(!a)return
 const t=$('#examTime')
 if(t)t.textContent=clock(Math.ceil(remain(a)/1000)*1000)
 if(!remain(a))endExam()
}
function launchPaper(i){
 const ids=Object.values(papers[i]).flat()
 launchExam('Mock '+(i+1),ids,7200,{paper:i,fresh:!ids.some(seen)&&!state.air.reports.some(x=>x.paper===i)})
}
function examNav(a){
 return `<div class="jumpList">${allSections.map(g=>{
  const items=a.ids.map((id,i)=>({i,q:get(id)})).filter(x=>x.q.group===g)
  if(!items.length)return ''
  return `<h3>${g} · ${items.filter(({i})=>a.answers[i]!=null).length}/${items.length}</h3><div class="jumpGrid">${items.map(({i})=>btn('jump:'+i,i+1,'jump '+(i===a.index?'at ':'')+(a.flags[i]?'flag ':a.answers[i]!=null?'answered ':a.visited[i]?'visited ':'')+(a.guesses[i]?'uncertain':''),`aria-label="Question ${i+1}${a.flags[i]?', flagged':''}${a.answers[i]!=null?', answered':''}"`)).join('')}</div>`
 }).join('')}<p class="note">Green means answered, purple means flagged, grey means visited and a dot marks a guess.</p>${btn('palette','Return to question','btn')}</div>`
}
function testContent(q,pick,show=false){
 const b=q.unit
 return `<div class="testQuestion ${b.context?'splitTest':''}">
 ${b.context?`<div class="testPassage"><h3>${esc(b.title||'Clues')}</h3><p>${esc(b.context)}</p>${b.table?displayMaterial(q):''}</div>`:''}
 <div class="testResponse"><h2 class="prompt">${esc(q.prompt)}</h2>${!b.table?displayMaterial(q):''}
 <div class="options ${q.figures?'visualOpts':''}">${q.choices.map((c,j)=>btn('select:'+j,`<b>${letter(j)}</b>${pickText(q,j)}`,'choice '+(show?(j===q.correct?'yes':j===pick?'no':''):pick===j?'selected':''),show?'disabled':'aria-pressed="'+(pick===j)+'"')).join('')}</div>
 ${show?`<div class="feedback ${pick===q.correct?'right':'wrong'}"><h3>${pick===q.correct?'Correct':pick==null?'Unanswered':'Incorrect'} · ${letter(q.correct)}</h3><p>${esc(q.explanation)}</p></div>`:''}
 </div></div>`
}
function testScreen(top){
 const a=state.air.attempt
 if(!a)return
 if(!remain(a))return endExam()
 if(!examClock)examClock=Date.now()
 const i=a.index,q=get(a.ids[i]),n=a.ids.length
 const pos=$('.testPassage')?.scrollTop
 const mark=(key,title,on)=>btn(key,title,'btn small '+(on?'chosen':''),'aria-pressed="'+!!on+'"')
 const secs=pace(q)
 root.innerHTML=`<div class="examwrap">
 <div class="playbar"><div class="wrap"><b>${esc(a.title)}</b><div class="timer ${remain(a)<60000?'negative':''}">${ico('clock',18)}<span id="examTime">${clock(Math.ceil(remain(a)/1000)*1000)}</span></div>${btn('submitTest','Submit','btn small primary')}</div></div>
 <main class="wrap"><div class="bar examhead">${btn('palette',examJump?'Hide questions':`Questions · ${Object.keys(a.answers).length}/${n} answered`,'btn small')}<b>${q.group} · ${i+1} / ${n}</b></div>
 <div class="panel">${examJump?examNav(a):`<div class="bar testMeta"><b>${esc(a.paper!=null?sectionInfo[q.group][0]:q.topic)}</b><span>Target ${secs}s</span></div>${testContent(q,a.answers[i])}`}</div></main>
 ${examJump?'':`<div class="examfoot"><div class="wrap"><div>${mark('flag','Review',a.flags[i])}${mark('guess','Guess',a.guesses[i])}${btn('clearPick','Clear','link')}</div><div>${btn('previous','Previous','btn small',i?'':'disabled')}${btn(i===n-1?'submitTest':'nextTest',i===n-1?'Finish':'Next','btn primary small')}</div></div></div>`}
 </div>`
 if(top)window.scrollTo(0,0)
 if(pos&&$('.testPassage')&&!top)$('.testPassage').scrollTop=pos
}
function testAction(key,v){
 const a=state.air.attempt
 if(!a)return
 if(!remain(a))return endExam()
 const i=a.index
 if(key==='submitTest'){
  const count=Object.keys(a.answers).length,flags=Object.values(a.flags).filter(Boolean).length
  return confirmAction('Submit this test?',`${count} of ${a.ids.length} answered · ${a.ids.length-count} blank · ${flags} marked for review. All selected answers count, including guesses.`,'Submit test',endExam)
 }
 examTime()
 if(key==='select')a.answers[i]=Number(v)
 if(key==='clearPick')delete a.answers[i]
 if(key==='flag')a.flags[i]=!a.flags[i]
 if(key==='guess')a.guesses[i]=!a.guesses[i]
 if(key==='palette')examJump=!examJump
 if(key==='jump'){a.index=Number(v);examJump=false}
 if(key==='previous'&&i)a.index--
 if(key==='nextTest'&&i<a.ids.length-1)a.index++
 a.visited[a.index]=true
 persist();testScreen(a.index!==i||key==='palette'||key==='jump')
}
function addLog(q,hit,ms,guess=false,skip=false){
 const log={id:q.id,at:Date.now(),date:today(),hit,ms,guess,slow:ms>pace(q)*1000,skip}
 state.air.logs.push(log)
 if(state.air.logs.length>5000)state.air.logs.splice(0,state.air.logs.length-5000)
}
function endExam(){
 const a=state.air.attempt
 if(!a)return
 if(modal.open){modal.close();waitToStart=null}
 examTime()
 examClock=0
 let hits=0,score=0,streak=0
 a.id='test-'+Date.now();a.day=a.day||today();a.at=Date.now()
 a.elapsed=Math.min(a.seconds*1000,Math.max(0,a.at-a.start))
 a.expired=remain(a)===0
 for(let i=0;i<a.ids.length;i++){
  const id=a.ids[i],q=get(id),hit=a.answers[i]===q.correct,ms=a.times[i]||0,guess=!!a.guesses[i]
  streak=hit?streak+1:0
  if(hit){hits++;score+=100+(guess?0:Math.round(50*Math.max(0,1-ms/(pace(q)*1000))))+(streak%3===0?25:0)}
  const h=recent(id),stage=hit&&!guess?Math.min((h.stage||0)+1,5):0
  state.hist[id]={n:(h.n||0)+1,hits:(h.hits||0)+Number(hit),miss:!hit,last:Date.now(),ms:(h.ms||0)+ms,stage,due:today([1,1,3,7,14,30][stage])}
  addLog(q,hit,ms,guess,a.answers[i]==null)
 }
 state.days[today()]=(state.days[today()]||0)+a.ids.length
 Object.assign(a,{hits,score})
 if(a.challenge!=null)state.air.best[a.challenge]=Math.max(state.air.best[a.challenge]||0,score)
 state.air.reports.unshift(a)
 if(state.air.reports.length>120)state.air.reports.length=120
 state.air.attempt=null;page='air';airTab='Reports';reportId=a.id;reviewIndex=-1
 persist();render(true);queueSync()
 if(a.challenge!=null&&hits){sound(true);celebrate()}
}
function filteredIndices(a){
 return a.ids.map((id,i)=>i).filter(i=>filterErrors==='All'||filterErrors==='Mistakes'&&a.answers[i]!==get(a.ids[i]).correct||filterErrors==='Guesses'&&a.guesses[i]||filterErrors==='Slow'&&a.times[i]>pace(get(a.ids[i]))*1000||filterErrors==='Flagged'&&a.flags[i])
}
function reportDetails(a){
 const allowed=filteredIndices(a),i=reviewIndex
 if(i>=0){
  const q=get(a.ids[i]),j=allowed.indexOf(i)
  return `<div class="bar sub">${btn('showReport:'+a.id,'Back to results','btn small')}<span>Question ${i+1} · ${clock(a.times[i]||0)} / ${pace(q)}s</span>${bookmark(q.id)}</div><section class="panel">${testContent(q,a.answers[i],true)}</section><div class="bar sub">${btn('analyse:'+allowed[j-1],'Previous','btn',j<1?'disabled':'')}${btn('analyse:'+allowed[j+1],'Next','btn primary',j+1>=allowed.length?'disabled':'')}</div>`
 }
 const rows=allSections.map(g=>{
   const idx=a.ids.map((id,k)=>k).filter(k=>get(a.ids[k]).group===g)
   if(!idx.length)return ''
   const n=idx.filter(k=>get(a.ids[k]).correct===a.answers[k]).length
   return `<div class="resultrow"><b>${sectionInfo[g][0]}</b><span>${n} / ${idx.length} correct · ${clock(idx.reduce((s,k)=>s+(a.times[k]||0),0))}</span></div>`
 }).join('')
 const rank=rankData[a.paper]
 return `<div class="bar sub"><h2>${esc(a.title)}</h2>${btn('allReports','All reports','btn small')}</div>
 <div class="metrics">${[[a.hits+'/'+a.ids.length,'Score'],[clock(a.elapsed),'Time used'],[Object.values(a.guesses).filter(Boolean).length,'Guesses'],[a.ids.filter((id,i)=>a.times[i]>pace(get(id))*1000).length,'Over target']].map(([v,t])=>`<div><strong>${v}</strong>${t}</div>`).join('')}</div>
 ${a.expired?'<p class="note">Time expired. All saved selections were scored.</p>':''}
 ${a.challenge!=null?`<p class="note">${a.score} points · Personal best ${state.air.best[a.challenge]}</p>`:''}
 ${a.paper!=null?`<p class="note">${a.fresh?'First run here':'Repeat or previously exposed'} · ${rank?`First-attempt rank ${Number(rank.place)} of ${Number(rank.players)} participating accounts on this mock.`:'A comparison appears after five eligible accounts sync a first attempt on this paper.'}</p>`:''}
 <div class="reviewList">${rows}</div>
 <h2 class="sub">Answer review</h2>
 ${tabs(['All','Mistakes','Guesses','Slow','Flagged'],filterErrors,'errors')}
 <div class="reviewList sub">${allowed.map(k=>{const q=get(a.ids[k]),selected=a.answers[k]
 return btn('analyse:'+k,`<div><b class="${selected===q.correct?'positive':'negative'}">${k+1}. ${selected==null?'Blank':selected===q.correct?'Correct':'Incorrect'}</b> · ${esc(q.topic)}</div><span>${a.guesses[k]?'Guess · ':''}${a.flags[k]?'Flag · ':''}${clock(a.times[k]||0)} / ${pace(q)}s</span>`,'resultrow')}).join('')||'<p class="empty">No questions in this filter.</p>'}</div>`
}
function reportHome(){
 const a=reportRef(reportId)
 if(a)return reportDetails(a)
 const logs=state.air.logs.filter(l=>l.date>=today(-6))
 const numbers=[[logs.length,'Last 7 days'],[pct(logs.filter(l=>l.hit).length,logs.length),'Correct'],[logs.filter(l=>l.guess).length,'Guessed'],[logs.filter(l=>l.slow).length,'Over target']]
 const risk=[...new Set(logs.filter(l=>l.guess||l.slow||!l.hit).reverse().map(l=>l.id))].slice(0,12)
 return `<h2 class="sub">Weekly report</h2>
 <div class="metrics">${numbers.map(([v,t])=>`<div><strong>${v}</strong>${t}</div>`).join('')}</div>
 <p class="note">This device · ${logs.filter(l=>l.skip).length} unanswered · ${clock(logs.reduce((s,l)=>s+Math.max(0,l.ms-pace(get(l.id))*1000),0))} beyond time targets. Includes regular practice since the upgrade.</p>
 ${risk.length?btn('risk','Revisit '+risk.length+' tricky items','btn primary'):''}
 <h2 class="sub">Tests and challenges</h2><div class="reviewList">${state.air.reports.map(a=>btn('showReport:'+a.id,`<div><b>${esc(a.title)}</b> · ${esc(a.day)}</div><span>${a.hits} / ${a.ids.length} · ${clock(a.elapsed)}</span>`,'resultrow')).join('')||'<p class="empty">Complete a section, mock or timed challenge for a detailed review.</p>'}</div>`
}
function airAction(key,v){
 if(key==='airTab'){page='air';airTab=v;reportId=null;reviewIndex=-1;filterErrors='All';render(true);return}
 if(key==='section')return dailySection(v)
 if(key==='mock')return launchPaper(+v)
 if(key==='challenge')return challenge(+v)
 if(key==='smart'){
  const ids=allSections.flatMap(g=>pickRound(practiceUnits.filter(u=>u.group===g&&u.qs.length===1),3))
  return begin('Adaptive practice',ids)
 }
 if(key==='reported')return begin('Source practice',['reported-'+v])
 if(key==='risk')return begin('Focused review',[...new Set(state.air.logs.filter(l=>l.date>=today(-6)&&(l.guess||l.slow||!l.hit)).reverse().map(l=>l.id))].slice(0,12))
 if(key==='showReport'){reportId=v;reviewIndex=-1}
 if(key==='errors')filterErrors=v
 if(key==='analyse')reviewIndex=Number(v)
 if(key==='allReports'){reportId=null;filterErrors='All'}
 if(key==='connect')return connectAccount()
 if(key==='signup')return connectAccount(true)
 if(key==='deviceSaved')return begin('Shared bookmarks',[...new Set(remoteRows.flatMap(x=>x.data.bookmarks))].filter(id=>Object.hasOwn(questions,id)||Object.hasOwn(puzzles,id)).slice(0,12))
 if(key==='disconnect')return disconnectAccount()
 if(key==='pull')return syncNow(true)
 if(key==='deviceReview')return reviewRemote()
 render(key!=='errors')
}

