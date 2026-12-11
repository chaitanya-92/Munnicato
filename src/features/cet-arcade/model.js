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
export function grade(history,q,choice,seconds){
 const old=history[q.id]||{},correct=choice===q.correct,last=choice===null?'skipped':correct?'correct':'wrong';
 return {...history,[q.id]:{...old,attempts:(old.attempts||0)+1,correct:(old.correct||0)+(correct?1:0),wrong:(old.wrong||0)+(last==='wrong'?1:0),skipped:(old.skipped||0)+(last==='skipped'?1:0),last,seconds:(old.seconds||0)+Math.max(0,Math.round(seconds)),first:old.first||last}};
}
export function toggleSaved(history,id){return {...history,[id]:{...history[id],saved:!history[id]?.saved}};}
export function stats(bank,history){
 const total=bank.reduce((a,q)=>{const h=history[q.id]||{};a.attempts+=h.attempts||0;a.correct+=h.correct||0;a.wrong+=h.wrong||0;a.skipped+=h.skipped||0;a.seconds+=h.seconds||0;if(h.last==='wrong')a.mistakes++;if(h.attempts)a.seen++;return a;},{attempts:0,correct:0,wrong:0,skipped:0,seconds:0,mistakes:0,seen:0});
 return {...total,accuracy:total.correct+total.wrong?Math.round(total.correct/(total.correct+total.wrong)*100):null};
}
