const games=[
 {id:'words',group:'VARC',name:'Word Match',desc:'Match words to their meanings.',color:'#ffe19a',tip:'Pair each word on the left with its meaning on the right.'},
 {id:'seats',group:'LR',name:'Seat Shuffle',desc:'Use clues to seat the cats.',color:'#a5efd4',tip:'All cats face north. Choose a seat, then tap a cat to place it. Tap an occupied seat to clear it.'},
 {id:'stack',group:'VARC',name:'Para Stack',desc:'Put sentences in the right order.',color:'#ffb8a9',tip:'Tap the sentences in reading order. Tap a chosen sentence to remove it.'},
 {id:'cipher',group:'LR',name:'Code Breaker',desc:'Crack the letter pattern.',color:'#bbd6ff',tip:'Infer the rule from the two examples. Build the code by tapping letters. The alphabet wraps from Z to A.'},
 {id:'read',group:'VARC',name:'Evidence Hunt',desc:'Find the proof in a passage.',color:'#d6c3ff',tip:'Choose the one sentence that most directly supports the claim.'},
 {id:'route',group:'LR',name:'Grid Trek',desc:'Trace turns and find the finish.',color:'#d4ef9c',tip:'Start at the cat, facing north. Each step is one square. Tap your final square.'}
]
const gameMap=Object.fromEntries(games.map(g=>[g.id,g]))
const vocabulary=`equivocal|open to different interpretations|His equivocal reply left both sides claiming victory.
mitigate|make less severe|Extra drainage can mitigate the effects of flooding.
corroborate|confirm with further evidence|Two receipts corroborate her account.
anomalous|deviating from the usual pattern|The team investigated an anomalous reading.
pragmatic|guided by practical needs|A temporary bridge was a pragmatic solution.
tacit|understood without being stated|The members gave their tacit approval by proceeding.
precarious|dangerously uncertain|A single client left the firm in a precarious position.
circumspect|careful to consider risks|She was circumspect about investing the entire sum.
tenuous|weak or poorly supported|The evidence suggests only a tenuous link.
alleviate|ease pain or distress|The new timetable helped alleviate commuter stress.
vindicate|show to be justified|The final audit would vindicate her decision.
obfuscate|make harder to understand|The technical language served to obfuscate a simple fee.
insular|closed to outside influences|The insular team rarely sought external opinions.
prolific|producing a great deal|The prolific writer finished four novels that year.
perfunctory|done with minimal care|A perfunctory inspection missed the leak.
intransigent|unwilling to compromise|The intransigent negotiator rejected every concession.
parsimonious|excessively unwilling to spend|The parsimonious host rationed even the tea.
ephemeral|lasting a short time|The publicity brought an ephemeral rise in sales.
resilient|quick to recover|The resilient crop survived a harsh season.
assiduous|showing sustained diligence|Her assiduous research uncovered a missing record.
delineate|describe the limits of|The charter will delineate each partner’s duties.
repudiate|reject or disown|The association chose to repudiate the statement.
impede|hinder progress|Frequent interruptions impede concentration.
bolster|provide extra support|The fresh evidence helped bolster the case.
capricious|prone to sudden changes|Capricious demand made inventory planning difficult.
conspicuous|easily noticed|His name was conspicuous by its absence.
salient|especially relevant or important|The brief highlights the salient findings.
ubiquitous|present almost everywhere|The once rare device is now ubiquitous.
reconcile|bring into agreement|The clerk tried to reconcile the two accounts.
concede|admit reluctantly|The critic had to concede that costs had fallen.
elicit|draw out a response|Open questions often elicit detailed replies.
subvert|undermine an established system|Backdoor deals subvert the tender process.
scrupulous|painstakingly honest and exact|The treasurer kept scrupulous records.
superfluous|more than is needed|Editing removed the superfluous details.
fortuitous|happening by chance|A fortuitous encounter led to a partnership.
ostensible|claimed or apparent|The ostensible purpose of the trip was research.
ambivalent|having conflicting feelings|She was ambivalent about moving abroad.
inadvertent|unintentional|An inadvertent omission delayed the filing.
prescient|able to anticipate events|Her prescient warning preceded a shortage.
arbitrary|based on whim instead of a rule|An arbitrary deadline made planning harder.
ameliorate|improve an undesirable situation|The city sought to ameliorate living conditions.
exacerbate|make an existing problem worse|Delays exacerbate the shortage.
preclude|make impossible|A conflict of interest may preclude participation.
engender|cause to arise|Unexplained delays engender suspicion.
meticulous|attentive to small details|The restoration required meticulous work.
dogmatic|treating opinions as unquestionable|His dogmatic tone discouraged debate.
reticent|reluctant to speak freely|She was reticent about her plans.
sceptical|inclined to doubt|The auditor was sceptical of the projection.
disparate|fundamentally different|The survey groups together disparate industries.
convoluted|excessively complicated|The convoluted procedure required six approvals.
nascent|just beginning to develop|The region has a nascent film industry.
obsolete|no longer in use|Digital files made the old format obsolete.
impartial|free from bias|Both parties wanted an impartial referee.
candid|frank and direct|Her candid review described every setback.
cursory|hasty and superficial|A cursory glance revealed a spelling error.
lucid|clear and easy to follow|His lucid explanation settled the issue.
antithesis|the direct opposite|The silent room was the antithesis of the crowded market.
anomaly|an exception to the pattern|They repeated the test to explain the anomaly.
conundrum|a puzzling problem|Scarcity amid excess supply presented a conundrum.
precedent|an earlier example guiding later decisions|The ruling set a precedent for similar claims.
viable|capable of working successfully|They found a viable alternative to imports.
futile|incapable of producing a useful result|Further appeals proved futile.
stringent|strictly demanding|The lab adopted stringent quality controls.
redundant|unnecessary because already covered|One clause repeated another and was redundant.
exonerate|clear of blame|The camera footage helped exonerate the driver.
disseminate|spread information widely|Clinics disseminate the new guidance.
usurp|take power without the right|A faction tried to usurp the chair’s authority.
juxtapose|place side by side for comparison|The editors juxtapose the two headlines.
inherent|existing as an essential part|Every forecast involves inherent uncertainty.
erratic|irregular and unpredictable|Erratic supply interrupted production.
implicit|suggested without direct expression|A promise of confidentiality was implicit in the invitation.
enduring|continuing over a long period|The reform had an enduring influence.
indispensable|absolutely necessary|Clean water is indispensable to the process.
benign|harmless in effect|The change appeared benign at first.
plausible|seeming reasonable or believable|The delay had a plausible explanation.
unprecedented|never previously experienced|The town recorded unprecedented rainfall.
refute|prove a claim false|A single counterexample can refute a universal claim.
scrutinise|examine closely|Reporters scrutinise changes in the budget.
defer|postpone to a later time|Members voted to defer the decision.
supersede|take the place of something older|The revised rules supersede the earlier version.`.split('\n').map(line=>line.split('|'))
const evidence=`A fuller train|A higher passenger count per train need not mean more people travelled by rail.|The operator cut the number of weekday trains from ten to eight.|The average load per train rose from 60 to 75, leaving total daily boardings at 600.|The company also repainted its stations.|The average ticket price stayed unchanged.|1|The total stays at 600 because 10 × 60 equals 8 × 75. Occupancy and total usage measure different things.
A cleaner survey|The new survey could miss dissatisfied customers who stopped using the service.|The retailer has conducted an annual survey for a decade.|This year the questionnaire was shorter.|Only customers who had made a purchase during the previous week were invited.|Satisfaction rose by six percentage points.|2|The invitation rule excludes former customers. A higher score alone cannot tell us whose answers are missing.
The library trial|Moving existing visits to a later hour could explain the apparent success.|After the branch extended its hours, entries after sunset doubled.|Most of the new evening visitors had previously come in the afternoon and stopped doing so.|A reading group also met on Fridays.|The branch had received an award the previous year.|1|The same people changed their visit times. Evening footfall alone gives no evidence of a rise in unique visitors.
The new app|The measured improvement may be due to a change in the test.|New recruits received a vocabulary app in June.|The trainer documented how often they used it.|July scores were higher than May scores.|July candidates chose from a list of answers while May candidates had to produce the words from memory.|3|Recognition and recall impose different demands. The two tests cannot isolate the effect of the app.
River watch|The apparent increase in pollution incidents may reflect better detection.|The number of monitoring stations tripled, including sites that previously had no coverage.|The department received more complaints from residents.|Each incident was given a reference number.|A public report will be published next month.|0|More observation points can uncover previously invisible incidents even if their underlying frequency stays constant.
Returns desk|A fall in returns does not on its own establish better product quality.|The manufacturer introduced recycled packaging.|Customers bought more accessories.|The period in which buyers could return an item was reduced from 30 days to seven.|The firm opened another warehouse.|2|A shorter return window mechanically removes opportunities to return faulty items.
The music school|Self-selection complicates the claim that optional coaching raised scores.|The programme took place on Saturday afternoons.|Before coaching began, those who signed up already practised twice as long as those who declined.|Every participant had access to the same studios.|The final recital was open to parents.|1|A difference in practice habits existed before the intervention and could influence later performance.
Beyond the average|A higher average wage can hide a fall in typical pay.|The firm publishes salary figures once a year.|It added a small senior division.|The payroll team revised the report format.|A few large executive raises lifted the mean even as the median wage fell.|3|The median describes the middle worker. A few unusually high observations can lift the mean.
A faster queue|The new measure leaves out time a customer actually spends waiting.|The bank starts its timer only after a customer finishes standing in line for a token.|The lobby now displays the next token number.|Several customers visit the bank before work.|The branch added one service desk.|0|The queue for a token happens before the clock starts and therefore disappears from the recorded wait.
The garden trial|Watering is a competing explanation for the difference in plant growth.|Two rows of saplings received different fertilisers.|Gardeners recorded height every Sunday.|The row that grew faster was also beside a leaking irrigation pipe.|Both rows were planted in May.|2|The leak gives the faster row another possible advantage, so the effect of fertiliser is uncertain.
Falling complaints|A barrier to reporting could explain why fewer complaints were registered.|The service began publishing monthly summaries.|Complaints now require an in-person visit during working hours instead of a phone call.|The firm received an award for its design.|Its busiest season begins in October.|1|The new process costs customers time and may discourage reports even when problems persist.
Power use|Lower electricity use at the office may shift consumption elsewhere.|Some staff began working from home three days a week.|The office meter recorded a decline.|The finance team revised its budget.|Home electricity use rose among remote workers and was excluded from the company total.|3|The office figure omits a measured increase at home. It cannot establish the combined effect.`.split('\n').map(line=>line.split('|'))
function shuffle(xs,rng=Math.random){
 const a=Array.from(xs)
 for(let i=a.length-1;i>0;i--){const k=Math.floor(rng()*(i+1));[a[i],a[k]]=[a[k],a[i]]}
 return a
}
function seeded(seed){
 let x=2166136261
 for(const ch of String(seed)) x=Math.imul(x^ch.charCodeAt(0),16777619)
 return ()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/4294967296}
}
function permutations(a){return a.length<2?[a]:a.flatMap((c,i)=>permutations(a.filter(v=>v!==c)).map(t=>[c,...t]))}
const permCache={}
function seating(index){
 const rng=seeded('seat'+index),n=5+index%2,letters=Array.from('ABCDEF').slice(0,n)
 const answer=shuffle(letters,rng)
 const pool=[]
 function add(text,ok){pool.push({text,ok})}
 for(let i=0;i<n;i++){
  const a=answer[i]
  if(i===0||i===n-1)add(a+' sits at the '+(i?'right':'left')+' end.',p=>p[i]===a)
  else add(a+' sits away from both ends.',p=>p[0]!==a&&p.at(-1)!==a)
  for(let j=i+1;j<n;j++){
    const b=answer[j],d=j-i
    if(d===1)add(a+' sits immediately left of '+b+'.',p=>p.indexOf(b)-p.indexOf(a)===1)
    if(d>1&&d<4)add(b+' sits '+(d===2?'two':'three')+' places to the right of '+a+'.',p=>p.indexOf(b)-p.indexOf(a)===d)
    if(d>1)add('Exactly '+(d-1)+' '+(d===2?'cat sits':'cats sit')+' between '+a+' and '+b+'.',p=>Math.abs(p.indexOf(b)-p.indexOf(a))===d)
    if(d>1)add(a+' sits somewhere to the left of '+b+'.',p=>p.indexOf(a)<p.indexOf(b))
  }
 }
 let left=permCache[n]??=permutations(letters),used=[]
 for(const c of shuffle(pool,rng)){
   const poss=left.filter(c.ok)
   if(poss.length<left.length){left=poss;used.push(c)}
   if(left.length===1)break
 }
 for(let i=used.length-1;i>=0;i--){
   const alt=used.filter((_,j)=>j!==i)
   if(permCache[n].filter(p=>alt.every(c=>c.ok(p))).length===1)used=alt
 }
 if(left.length!==1||left[0].join('')!==answer.join(''))throw Error('Ambiguous row')
 const explanation=used.map(c=>{const cats=c.text.match(/\b[A-F]\b/g)||[];return c.text+' '+cats.map(x=>x+' is in seat '+(answer.indexOf(x)+1)).join(' and ')+'.'}).join('\n')
 return {choices:letters,answer,clues:used.map(c=>c.text),explanation}
}
function cipher(index){
 const rng=seeded('cipher'+index), words=shuffle('FROST PLANT RIVER OCEAN CHART BLAZE TRACK SHINE PROUD BRAVE CLOUD FIELD GRANT CLIMB STONE LIGHT WRITE FLASH CRANE HEART BEAST MATCH SCORE STAGE PARTY MOVIE UNTIL ROUND PLANE BREAD GRAND WHEAT FRESH COVER CROWN DREAM MUSIC SWEPT HOUSE SPEAK BRAIN LOGIC'.split(' '),rng)
 const shift=1+Math.floor(rng()*5),m=index%6
 const rules=['Advance each letter by '+shift+'.','Move odd positions forward by '+shift+' and even positions back by '+shift+'.','Reverse the word, then advance each letter by '+shift+'.','Advance the letters by 1, 2, 3, 4 and 5 places respectively.','Mirror every letter in the alphabet, so A becomes Z, B becomes Y, and so on.','Move the last letter to the front, then shift every letter back by '+shift+'.']
 function code(w){
   let chars=[...w]
   if(m===2)chars.reverse()
   if(m===5)chars.unshift(chars.pop())
   return chars.map((c,i)=>{
    const rank=c.charCodeAt(0)-65
    return String.fromCharCode(65+(26+(m===4?25-rank:rank+(m===3?i+1:m===5||m===1&&i%2?-shift:shift)))%26)
   }).join('')
 }
 const answer=[...code(words[2])],choices=shuffle([...answer,...shuffle([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].filter(c=>!answer.includes(c)),rng).slice(0,5)],rng)
 return {examples:words.slice(0,2).map(w=>[w,code(w)]),word:words[2],choices,answer,explanation:rules[m]+' '+words[2]+' becomes '+answer.join('')+'.'}
}
function route(index){
 const rng=seeded('route'+index)
 const dirs=[-7,1,7,-1],names=['north','east','south','west']
 for(let loop=0;loop<1000;loop++){
   let pos=24,dir=0,steps=[],trail=[24],exp=[]
   const n=4+index%3
   for(let k=0;k<n;k++){
    const turn=k?(rng()>.5?1:3):0
    dir=(dir+turn)%4
    const room=[Math.floor(pos/7),6-pos%7,6-Math.floor(pos/7),pos%7][dir]
    if(!room)break
    const amt=1+Math.floor(rng()*Math.min(4,room))
    steps.push((k?(turn===1?'Right':'Left'):'Forward')+' '+amt)
    for(let i=0;i<amt;i++){pos+=dirs[dir];trail.push(pos)}
    exp.push(amt+' '+names[dir])
   }
   if(steps.length===n&&pos!==24&&new Set(trail).size===trail.length){
    return {steps,trail,answer:[pos],explanation:'From the centre, move '+exp.join(', ')+'. You finish in row '+(1+Math.floor(pos/7))+', column '+(pos%7+1)+', counting from the top left.'}
   }
 }
 throw Error('No route')
}
function buildBoard(type,index,q){
 if(type==='seats')return seating(index)
 if(type==='route')return route(index)
 if(type==='cipher')return cipher(index)
 if(type==='stack'){
  const choices=q.prompt.split('\n').slice(1).map(s=>s.slice(3)),answer=[...q.choices[q.correct]].map(c=>c.charCodeAt(0)-65)
  return {choices,answer,explanation:q.explanation.split('Option traps:')[0].trim()}
 }
 if(type==='read'){
  const [title,claim,...parts]=evidence[index]
  return {title,claim,choices:parts.slice(0,4),answer:[Number(parts[4])],explanation:parts[5]}
 }
 const rng=seeded('match'+index),pairs=shuffle(vocabulary,seeded('vocabulary'+Math.floor(index/20))).slice((index%20)*4,index%20*4+4)
 let answer=shuffle([0,1,2,3],rng)
 if(answer.every((x,i)=>x===i))answer.reverse()
 return {choices:pairs.map(p=>p[0]),defs:answer.map(i=>pairs[i][1]),answer:answer.map((_,i)=>answer.indexOf(i)),explanation:pairs.map(([w,d,e])=>w+' — '+d+'. '+e).join('\n\n')}
}
