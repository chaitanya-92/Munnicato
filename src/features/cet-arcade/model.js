export const TOPICS={all:'All English challenges',grammar:'Grammar & tenses','sentence-correction':'Sentence correction',vocabulary:'Vocabulary & word usage','para-jumbles':'Para jumbles','fill-in-the-blanks':'Fill in the blanks'};
export const SOURCES=[
 {exam:'MBA',name:'Apti4All · MBA CET VARC papers',url:'https://www.apti4all.com/cat-mba/previous-year-papers/mah-cet/varc-pyqs'},
 {exam:'MCA',name:'Aspire Study · MCA CET English papers',url:'https://test.aspirestudy.in/library/pyq/12/MAH%20CET%20MCA?key=English&view=sub'},
 {exam:'Both',name:'State CET Cell · official sources',url:'https://cetcell.mahacet.org/'}
];
export const signature=q=>q.prompt.toLowerCase().replace(/\s+/g,' ').trim();
const forbidden=/\b(cloze|reading comprehension|passage comprehension|critical reading|paragraph summary)\b/i;
export const validQuestion=q=>Boolean(q&&typeof q.id==='string'&&q.id.length>0&&q.topic!=='all'&&Object.hasOwn(TOPICS,q.topic)&&['standard','hard'].includes(q.difficulty)&&typeof q.prompt==='string'&&q.prompt.trim()&&!q.passage&&!forbidden.test(q.label||'')&&!/^(read (the|this) passage|based on the passage)/i.test(q.prompt)&&Array.isArray(q.choices)&&q.choices.length>=4&&q.choices.length<=5&&q.choices.every(x=>typeof x==='string'&&x.trim())&&new Set(q.choices.map(x=>x.trim().toLowerCase())).size===q.choices.length&&Number.isInteger(q.correct)&&q.correct>=0&&q.correct<q.choices.length&&typeof q.explanation==='string'&&q.explanation.trim()&&Number.isFinite(q.seconds)&&q.seconds>0&&q.seconds<=600);
const sourceURL=value=>{try{return new URL(value).protocol==='https:';}catch{return false;}};
export function importQuestions(input,existing){
 if(!Array.isArray(input)||input.length>1000)throw Error('Upload a JSON array of at most 1,000 questions.');
 const ids=new Set(existing.map(q=>q.id)),seen=new Set(existing.map(signature)),out=[];
 let rejected=0;
 for(const item of input){
  if(!validQuestion(item)||!['MBA','MCA'].includes(item.exam)||!Number.isInteger(item.year)||item.year<2000||item.year>new Date().getFullYear()||typeof item.slot!=='string'||!item.slot.trim()||!sourceURL(item.sourceUrl)||ids.has(item.id)||seen.has(signature(item))){rejected++;continue;}
  const {id,topic,difficulty,prompt,choices,correct,explanation,seconds,exam,year,slot,sourceUrl}=item;
  out.push({id,topic,difficulty,prompt,choices,correct,explanation,seconds,exam,year,slot,sourceUrl,label:String(item.label||TOPICS[topic]).slice(0,160),concept:String(item.concept||item.label||topic).slice(0,160),origin:'imported'});
  ids.add(id);seen.add(signature(item));
 }
 return {items:out,rejected};
}
export function eligible(bank,history,settings){
 return bank.filter(q=>(settings.topic==='all'||q.topic===settings.topic)&&(!settings.concept||q.label===settings.concept)&&(settings.difficulty==='all'||q.difficulty===settings.difficulty)&&(settings.source==='all'||settings.source==='original'&&q.origin==='original'||settings.source===q.exam&&q.origin==='imported')&&(settings.mode!=='unseen'||!history[q.id]?.attempts)&&(settings.mode!=='mistakes'||history[q.id]?.last==='wrong')&&(settings.mode!=='saved'||history[q.id]?.saved));
}
export function selectRound(bank,history,settings,random=Math.random){
 const pool=eligible(bank,history,settings);
 // Prefer unseen material, then revisit incorrect concepts; never silently lower difficulty.
 const scored=pool.map(q=>({q,weight:random()+(settings.mode==='mixed'?(!history[q.id]?.attempts?2:history[q.id].last==='wrong'?1:0):0)}));
 return scored.sort((a,b)=>b.weight-a.weight).slice(0,settings.count).map(x=>x.q.id);
}
export function grade(history,q,choice,seconds,day=localDay()){
 const old=history[q.id]||{},correct=choice===q.correct,last=choice===null?'skipped':correct?'correct':'wrong';
 const step=correct?Math.min(5,(old.reviewStep||0)+1):0,interval=correct?[1,3,7,14,30][step-1]:1;
 return {...history,[q.id]:{...old,attempts:(old.attempts||0)+1,correct:(old.correct||0)+(correct?1:0),wrong:(old.wrong||0)+(last==='wrong'?1:0),skipped:(old.skipped||0)+(last==='skipped'?1:0),last,seconds:(old.seconds||0)+Math.max(0,Math.round(seconds)),first:old.first||last,reviewStep:step,due:addDays(day,interval),lastDay:day}};
}
export function toggleSaved(history,id){return {...history,[id]:{...history[id],saved:!history[id]?.saved}};}
export function stats(bank,history){
 const total=bank.reduce((a,q)=>{const h=history[q.id]||{};a.attempts+=h.attempts||0;a.correct+=h.correct||0;a.wrong+=h.wrong||0;a.skipped+=h.skipped||0;a.seconds+=h.seconds||0;if(h.last==='wrong')a.mistakes++;if(h.attempts){a.seen++;if(h.first==='correct')a.firstCorrect++;}return a;},{attempts:0,correct:0,wrong:0,skipped:0,seconds:0,mistakes:0,seen:0,firstCorrect:0});
 return {...total,freshAccuracy:total.seen?Math.round(total.firstCorrect/total.seen*100):null,accuracy:total.correct+total.wrong?Math.round(total.correct/(total.correct+total.wrong)*100):null};
}

export function localDay(now=new Date()){return [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');}
export function addDays(day,n){const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
export function weekStart(day){const d=new Date(day+'T12:00:00Z');return addDays(day,-((d.getUTCDay()+6)%7));}
// A stable holdout is never shown during ordinary practice. Existing exposures are excluded from tests.
export function isReserved(q){if(q.origin!=='original')return false;let h=2166136261;for(const c of q.id){h=Math.imul(h^c.charCodeAt(0),16777619);}return (h>>>0)%5===0;}
export const practiceBank=(bank,history={})=>bank.filter(q=>!isReserved(q)||history[q.id]?.released===true);
export const reservedBank=bank=>bank.filter(isReserved);
export const dueCount=(bank,history,day)=>practiceBank(bank,history).filter(q=>history[q.id]?.attempts&&(history[q.id].due?history[q.id].due<=day:history[q.id].last==='wrong')).length;
export function conceptStats(bank,history){
 const out=new Map();for(const q of bank){const h=history[q.id];if(!h?.attempts)continue;const key=q.concept||q.label||q.topic;const c=out.get(key)||{key,label:q.label||q.topic,attempts:0,wrong:0,correct:0};c.attempts+=h.attempts;c.wrong+=h.wrong||0;c.correct+=h.correct||0;out.set(key,c);}
 return [...out.values()].sort((a,b)=>b.wrong/(b.correct+b.wrong||1)-a.wrong/(a.correct+a.wrong||1)||b.wrong-a.wrong);
}
const shuffled=(items,random)=>items.map(q=>({q,r:random()})).sort((a,b)=>a.r-b.r).map(x=>x.q);
export function dailyMission(bank,history,day,count=45,random=Math.random){
 const pool=practiceBank(bank,history),picked=new Set(),out=[],weak=new Set(conceptStats(pool,history).filter(x=>x.wrong>0&&x.correct/(x.correct+x.wrong||1)<.85).map(x=>x.key));
 const fresh=q=>!history[q.id]?.attempts, due=q=>history[q.id]?.attempts&&(history[q.id].due?history[q.id].due<=day:history[q.id].last==='wrong');
 const take=(items,n)=>{let added=0;for(const q of shuffled(items,random)){if(added>=n||out.length>=count)break;if(picked.has(q.id))continue;picked.add(q.id);out.push(q);added++;}};
 const quota=[Math.round(count*.4),Math.round(count*.3),Math.round(count*.2)];
 // Due review is reserved first, then unfamiliar variants in weak concepts, then broad fresh work.
 take(pool.filter(due),quota[2]);take(pool.filter(q=>fresh(q)&&weak.has(q.concept||q.label||q.topic)),quota[1]);
 // Distribute new items across topics instead of letting vocabulary dominate the round.
 const topicKeys=Object.keys(TOPICS).filter(t=>t!=='all');
 for(const t of topicKeys)take(pool.filter(q=>q.topic===t&&fresh(q)),Math.floor(quota[0]/topicKeys.length));
 take(pool.filter(q=>q.difficulty==='hard'&&fresh(q)),Math.max(0,count-quota.reduce((a,b)=>a+b,0)));
 take(pool.filter(fresh),count-out.length);take(pool.filter(due),count-out.length);
 // No forced early review solely to fill the round.
 return shuffled(out,random).map(q=>q.id);
}
export function weeklyAssessment(bank,history,count=20,random=Math.random){
 const pool=reservedBank(bank).filter(q=>!history[q.id]?.attempts);
 if(pool.length<count)return [];
 const keys=Object.keys(TOPICS).filter(t=>t!=='all'),out=[],used=new Set();
 for(const t of keys)for(const q of shuffled(pool.filter(q=>q.topic===t),random).slice(0,Math.floor(count/keys.length))){out.push(q);used.add(q.id);}
 for(const q of shuffled(pool.filter(q=>!used.has(q.id)),random)){if(out.length>=count)break;out.push(q);}
 return shuffled(out,random).map(q=>q.id);
}
export function assessmentResult(answers,total,day){const correct=answers.filter(a=>a.correct).length;return {day,total,correct,score:Math.round(100*correct/Math.max(1,total)),skipped:total-answers.filter(a=>a.choice!==null).length,seconds:Math.round(answers.reduce((s,a)=>s+a.seconds,0))};}
