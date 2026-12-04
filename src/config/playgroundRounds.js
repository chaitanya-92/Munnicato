import {gameById} from './playground.js';
import {curatedDictionaryWords} from './dailyLessonLibrary.js';
import {GRAMMAR_EXERCISES} from '../data/grammarExercises.js';
import {RC_LESSONS,RC_PASSAGES} from './englishAcademy.js';
import {MINIMAL_PAIRS} from './speechTraining.js';
const pick=(a,r)=>a[Math.floor(r()*a.length)];
export function randomFor(seed){let n=2166136261;for(const c of seed)n=Math.imul(n^c.charCodeAt(0),16777619);return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
export function shuffle(a,r){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
const words=curatedDictionaryWords().filter(w=>w.word&&w.meaning&&w.example);
const q=(prompt,correct,wrong,why,r,extra={})=>{const choices=shuffle([correct,...wrong.filter(x=>x!==correct).slice(0,3)],r);return {prompt,choices,correct:choices.indexOf(correct),why,...extra};};
const vocab= (id,r)=>{const w=pick(words,r),others=shuffle(words.filter(x=>x.word!==w.word&&x.meaning!==w.meaning),r).slice(0,3);
 if(id==='context-master'){const escaped=w.word.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&');const blank=w.example.replace(new RegExp('\\b'+escaped+'\\b','i'),'_____');if(blank!==w.example)return q(blank,w.word,others.map(x=>x.word),w.meaning+' · '+w.example,r);}
 if(id==='vocabulary-sprint'||id==='word-association')return q('Which meaning best matches “'+w.word+'”?',w.meaning,others.map(x=>x.meaning),w.example,r);
 return q((id==='word-upgrade'?'Choose a precise word: ':id==='synonym-battle'?'Choose the closest equivalent to: ':'Find the word: ')+w.meaning,w.word,others.map(x=>x.word),w.example,r);
};
const social=[
 ['A friend cancels at the last minute.','Is everything okay? Let’s find another time.','You always ruin things.','I will never speak to you again.','Acknowledge the situation without assuming intent.'],
 ['Someone interrupts your explanation.','Could I finish my thought first?','Stop talking.','Say nothing even if it matters.','A calm boundary lets both people speak.'],
 ['A colleague says your explanation was unclear.','Which part should I explain differently?','You just were not listening.','My explanation was perfect.','Ask for specific feedback.'],
 ['A friend looks quiet after an unsuccessful interview.','They may be disappointed; ask how they feel.','They definitely hate you.','They are certainly happy.','Context suggests possibilities, not certain emotions.'],
 ['Someone turns down an invitation.','No worries. Maybe another time.','You owe me an explanation.','Accept it for them.','Respect their choice.'],
 ['A classmate asks for help while you are busy.','I can help after my deadline.','I must cancel all my work.','You are wasting my time.','Offer a realistic boundary.']
];
const emotionalContexts=[social[3],['A teammate becomes quiet after their proposal is rejected.','They may feel disappointed; invite their perspective.','They are definitely angry.','They do not care.','Avoid assuming an emotion from a single cue.'],['A client asks several questions after a pricing change.','They may need clarity; ask what concerns them.','They are trying to insult you.','They have accepted the price.','Clarify the concern before interpreting intent.'],['A colleague speaks unusually quickly before presenting.','They may be nervous or excited; offer support if appropriate.','They are certainly dishonest.','They are definitely bored.','Speech pace alone cannot establish emotion.'],['A friend gives a short reply after a long day.','They may be tired; check in without pressure.','They dislike you.','They must be hiding something.','Consider context and ask rather than assume.']];
const paragraphs=[
 ['The bus service was unreliable.','Residents asked for a more frequent timetable.','The council tested extra buses on busy routes.','Waiting times fell during the trial.'],
 ['A library began offering digital resources.','Some readers struggled to use them.','Staff arranged short training sessions.','More visitors were able to access the resources.'],
 ['The team noticed repeated errors in reports.','They traced the errors to a confusing template.','They redesigned it with clearer labels.','The next reports contained fewer mistakes.'],
 ['The park lacked shade in summer.','Residents suggested planting native trees.','Volunteers planted trees along the paths.','As the trees grow, they should provide more shade.'],
 ['A school introduced a new reading club.','Initially, few students attended.','Students suggested choosing books together.','Participation increased after the change.']
];
const listening=[
 ['At the planning meeting, Nisha will own the budget review by Thursday, while Omar will confirm vendor availability on Friday.','Who owns the budget review?','Nisha',['Omar','The vendor','The chair']],
 ['The client approved the prototype, but asked us to postpone launch until the security review is complete.','What must happen before launch?','Security review',['Prototype approval','Budget increase','New design']],
 ['At the networking event, Priya mentioned that she leads operations and is exploring sustainable packaging.','What is Priya exploring?','Sustainable packaging',['Recruitment','Financial reporting','Website design']],
 ['Daniel will send the revised proposal on Wednesday; the decision meeting remains on Monday next week.','When is the decision meeting?','Monday next week',['Wednesday','Friday','Tuesday']],
 ['The team agreed to keep the current deadline but reduce the initial scope to the essential features.','What changed?','Initial scope',['Deadline','Team size','Budget']],
 ['The train leaves at seven forty from platform three.','Which platform?','Three',['Two','Four','Five']],
 ['Maya moved the meeting from Tuesday to Thursday because her flight was delayed.','What day is the meeting now?','Thursday',['Tuesday','Monday','Friday']],
 ['Please bring two notebooks and a blue pen to the workshop.','What colour is the pen?','Blue',['Black','Red','Green']],
 ['The shop closes at six on weekdays but stays open until eight on Saturdays.','When does it close on Saturdays?','Eight',['Six','Seven','Five']],
 ['I ordered tea, but my friend asked for coffee and a sandwich.','What did the friend order to drink?','Coffee',['Tea','Water','Juice']]
];
const topics=['Brief a colleague on a delayed project: explain the issue, impact and next step.','Explain a difficult decision to someone who disagrees.','Introduce yourself to a new professional contact in one minute.','Summarise a recent lesson and how you would apply it at work.','Explain a complex idea to an audience unfamiliar with your field.','What makes a friendship last?','Describe a decision you changed your mind about.','What makes a city pleasant to live in?','Should people learn a new skill every year?','What does it mean to listen well?','Explain a mistake that taught you something.','Would you prefer a predictable or adventurous life?','What makes a good teacher?'];
const scenes=[{title:'A rainy railway platform',scene:'rain'},{title:'A quiet hilltop at sunset',scene:'hill'},{title:'A bookshop on a busy street',scene:'books'}];
const forbidden=[['Smartphone','phone','screen','call','mobile','internet'],['Music','song','sound','sing','listen','instrument'],['Airport','plane','flight','travel','ticket','pilot'],['Library','book','read','shelf','study','borrow'],['Coffee','drink','cup','cafe','hot','bean']];
const groups=[
 [['Weather','rain','snow','hail','fog'],['Furniture','chair','table','desk','sofa'],['Music','guitar','piano','violin','flute'],['Feelings','joy','anger','fear','grief']],
 [['Writing tools','pen','pencil','marker','chalk'],['Fruit','mango','pear','plum','peach'],['Travel','train','bus','ferry','tram'],['Time','hour','minute','second','week']],
 [['Water places','river','lake','pond','ocean'],['Clothes','shirt','coat','skirt','dress'],['Shapes','circle','square','triangle','oval'],['Kitchen tools','spoon','fork','knife','whisk']]
];
const crosswords=[
 {across:'CLEAR',down:'CALM',clueA:'Easy to understand',clueD:'Not agitated',cross:0},
 {across:'BRAVE',down:'BOLD',clueA:'Willing to face fear',clueD:'Confident and daring',cross:0},
 {across:'TRUST',down:'TRUE',clueA:'Confidence in someone’s reliability',clueD:'Accurate or genuine',cross:0},
 {across:'FOCUS',down:'FACT',clueA:'Direct attention towards something',clueD:'Something established as true',cross:0}
];
const chatStarters={
 'random-conversation':['What has been the most interesting part of your week?','What is something you have been curious about lately?','If you could change one thing about your routine, what would it be?'],
 'what-to-say':['I have to cancel our plans today. I know you were looking forward to it.','I am not sure I understood your idea. Could you explain it?'],
 'keep-going':['I just moved to a new city and do not know many people yet.','I started learning to cook last month.'],
 'question-master':['I left my previous job to start a small business.','I decided to take a year off to travel.'],
 'awkward-silence':['We have been standing in the queue for a while. I guess it is quiet today.','Well, that is pretty much everything about my weekend.'],
 'role-reversal':['You are the customer and I am the shopkeeper. How can I help?','You are the interviewer today. Ask me about my experience.'],
 'assertiveness':['Could you take on this extra deliverable today even though your schedule is full?','Can you stay late again today?'],
 'debate-arena':['I think working from home is better for everyone. Do you disagree?','I believe examinations should be replaced with projects.'],
 'negotiation':['Our budget is fixed, but we need additional deliverables. What trade-offs can we explore?','I need the work delivered tomorrow, but your deadline is Friday.','We both need the same specialist next week. How can we agree on priorities?'],
 'first-impressions':['Hi! I am new to this group. Tell me a little about yourself.','Nice to meet you. What brings you here?'],
 'interview-roulette':['Tell me about a time you handled a difficult problem.','What is a skill you have learned recently?'],
 'difficult-conversations':['I felt ignored during our discussion yesterday. Can we talk about it?','I am disappointed that the agreed work is not finished yet.']
};
export function makeRound(id,seed){
 const game=gameById(id);if(!game)throw Error('Unknown game');
 const r=randomFor(seed),engine=game.engine;
 if(engine==='wordle')return {engine,answer:pick(['CLEAR','BRAVE','TRUST','FOCUS','LEARN','THINK','VOICE','REACH','SHARE','PRIDE','PEACE','ADAPT','GRACE','GUIDE','ALERT'],r),prompt:'Guess the five-letter word.'};
 if(engine==='groups'){const sets=pick(groups,r);return {engine,sets,words:shuffle(sets.flatMap(x=>x.slice(1)),r),prompt:'Select four words that belong together.'};}
 if(engine==='crossword')return {engine,...pick(crosswords,r),prompt:'Solve two intersecting clues.'};
 if(engine==='order'){const ordered=id==='para-jumble'?pick(paragraphs,r):pick(GRAMMAR_EXERCISES,r).correct.trim().split(/\s+/);return {engine,items:shuffle(ordered.map((text,i)=>({text,id:i})),r),answer:ordered.map((_,i)=>i),prompt:id==='para-jumble'?'Arrange these sentences into a coherent paragraph.':'Arrange the words into a natural sentence.'};}
 if(engine==='chat')return {engine,prompt:pick(chatStarters[id]||chatStarters['random-conversation'],r)};
 if(engine==='speech'){
  let prompt=pick(topics,r),reference='',avoid=[],scene=null;
  if(id==='story-builder')prompt='Tell a story using: '+shuffle(words,r).slice(0,5).map(w=>w.word).join(', ');
  if(id==='sell-this')prompt='Convince someone to buy or use '+pick(['a new team workflow','a reusable bottle','a professional development course','a community initiative','a project proposal'],r)+'.';
  if(id==='explain-five')prompt='Explain '+pick(['inflation','cloud computing','compound interest','a project budget','data privacy'],r)+' to an adult who is unfamiliar with the subject. Avoid jargon and use one concrete example.';
  if(id==='forbidden-words'){const f=pick(forbidden,r);prompt='Describe '+f[0]+' without saying it or these words: '+f.slice(1).join(', ');avoid=f.map(x=>x.toLowerCase());}
  if(id==='rapid-fire')prompt=shuffle(topics,r).slice(0,4).map((x,i)=>(i+1)+'. '+x).join('\n');
  if(id==='picture-story'){scene=pick(scenes,r);prompt='Tell a story about this scene: '+scene.title;}
  if(id==='shadowing')reference=pick(words,r).example;
  if(id==='listen-retell')reference=pick(RC_PASSAGES,r).passage;
  return {engine,prompt,reference,avoid,scene,seconds:id==='listen-retell'?120:60};
 }
 const makeQuestion=()=>{
  if(engine==='listen'){
   if(id==='minimal-pair'){const p=pick(MINIMAL_PAIRS,r),word=pick(p.words,r);return q('Which word did you hear?',word,p.words.filter(x=>x!==word),'Listen again and compare the sounds.',r,{audio:word});}
   const [audio,prompt,correct,wrong]=pick(listening,r);
   if(id==='missing-word'){const token=audio.match(new RegExp('\\b'+correct+'\\b','i'));return q(token?audio.replace(new RegExp('\\b'+correct+'\\b','i'),'_____'):prompt,correct,wrong,'Listen for the missing detail.',r,{audio});}
   return q(prompt,correct,wrong,'Replay the reference to check the detail.',r,{audio});
  }
  if(game.category==='words')return vocab(id,r);
  if(['grammar-battle','sentence-surgeon'].includes(id)){const x=pick(GRAMMAR_EXERCISES,r);return q(id==='sentence-surgeon'?'Repair: '+x.incorrect:'Choose the standard sentence.',x.correct,[x.incorrect],x.explanation,r);}
  if(id==='odd-sentence'||id==='missing-sentence'){const a=pick(paragraphs,r);if(id==='odd-sentence')return q('Which sentence does not belong?', 'The moon orbits the Earth.',a.slice(0,3),'The other sentences share one topic.',r,{passage:'Choose the unrelated sentence.'});return q(a[0]+' '+a[1]+' _____ '+a[3],a[2],pick(paragraphs.filter(x=>x!==a),r).slice(0,3),'The missing sentence links the problem to its result.',r);}
  if(game.category==='reasoning'){if(id==='reading-sprint'){const p=pick(RC_PASSAGES,r),x=pick(p.questions,r);return q(x[0],x[1][x[2]],x[1].filter((_,i)=>i!==x[2]),x[3],r,{passage:p.passage});}const target={ 'summary-master':['rc-topic','rc-summary'],'inference-detective':['rc-inference','rc-contrast'],'argument-master':['rc-argument','rc-strengthen']}[id];const x=pick(RC_LESSONS.filter(x=>target?.includes(x.id)),r);return q(x.question,x.options[x.correct],x.options.filter((_,i)=>i!==x.correct),x.why,r,{passage:x.example});}
  const x=id==='emotion-detective'?pick(emotionalContexts,r):pick(social.filter((_,i)=>i!==3),r);return q(x[0],x[1],[x[2],x[3]],x[4],r);
 };
 const questions=[];const used=new Set();
 for(let i=0;i<50&&questions.length<5;i++){const question=makeQuestion();const key=question.prompt+'|'+(question.audio||'')+'|'+question.choices[question.correct];if(!used.has(key)){used.add(key);questions.push(question);}}
 while(questions.length<5)questions.push(makeQuestion());
 // Listening audio contains the answer, so listening games are participation-only.
 return {engine,questions,prompt:'Five quick rounds'};
}
export function publicRound(round){if(round.engine==='wordle')return {engine:round.engine,prompt:round.prompt};if(round.engine==='groups')return {engine:round.engine,prompt:round.prompt,words:round.words};if(round.engine==='crossword')return {engine:round.engine,prompt:round.prompt,lengthA:round.across.length,lengthD:round.down.length,clueA:round.clueA,clueD:round.clueD,cross:round.cross};if(round.engine==='order')return {engine:round.engine,prompt:round.prompt,items:round.items};if(round.questions)return {...round,questions:round.questions.map(({correct,why,...q})=>q)};return round;}
export function wordleMarks(guess,answer){const g=guess.split(''),a=answer.split(''),out=g.map(()=>0);g.forEach((x,i)=>{if(x===a[i]){out[i]=2;a[i]=null;}});g.forEach((x,i)=>{if(out[i])return;const j=a.indexOf(x);if(j>=0){out[i]=1;a[j]=null;}});return out;}
export function gradeRound(round,input){const engine=round.engine;
 if(round.questions){if(!Array.isArray(input)||input.length!==round.questions.length||input.some((v,i)=>!Number.isInteger(v)||v<0||v>=round.questions[i].choices.length))throw Error('Answer every question.');const results=round.questions.map((q,i)=>({correct:q.correct,why:q.why,ok:input[i]===q.correct}));return {points:engine==='listen'?0:results.filter(x=>x.ok).length*20,results};}
 if(engine==='wordle'){if(!Array.isArray(input)||input.length<1||input.length>6||input.some(x=>!/^[A-Z]{5}$/.test(x)))throw Error('Invalid guesses.');const win=input.includes(round.answer);return {points:win?100:0,answer:round.answer};}
 if(engine==='order'){if(!Array.isArray(input)||input.length!==round.answer.length||new Set(input).size!==input.length||input.some(x=>!round.answer.includes(x)))throw Error('Arrange all items.');const correct=input.every((x,i)=>x===round.answer[i]||round.items.find(a=>a.id===x)?.text===round.items.find(a=>a.id===round.answer[i])?.text);return {points:correct?100:0,answer:round.answer.map(id=>round.items.find(x=>x.id===id).text).join(' ')};}
 if(engine==='groups'){if(!Array.isArray(input)||input.length!==4||input.some(x=>!Array.isArray(x)||x.length!==4)||new Set(input.flat()).size!==16||input.flat().some(x=>!round.words.includes(x)))throw Error('Create four groups.');const n=input.filter(a=>round.sets.some(s=>a.every(x=>s.slice(1).includes(x)))).length;return {points:n*25,answer:round.sets.map(x=>x[0]+': '+x.slice(1).join(', ')).join('\n')};}
 if(engine==='crossword'){if(!Array.isArray(input)||input.length!==2||input.some(x=>typeof x!=='string'||x.length>20))throw Error('Fill both clues.');return {points:(input[0].toUpperCase()===round.across?50:0)+(input[1].toUpperCase()===round.down?50:0),answer:round.across+' / '+round.down};}
 return {points:0,answer:'Practice completed. Open-ended activities do not award objective points.'};
}
