// Practice completion and assessed performance are separate evidence types.
export const RECALL_RATINGS=['again','good','easy','skipped'];
export const itemKey=(item,kind)=>kind==='vocabulary'?item.word:kind==='expressions'?item.text:item.id;
export function rateDailyItem(items,kind,old,input,now){
 const keys=items.map(x=>itemKey(x,kind));
 if(typeof input.itemKey!=='string'||!keys.includes(input.itemKey)||!RECALL_RATINGS.includes(input.rating)&&input.rating!==null)return null;
 const previous=old?.itemRatings||{};
 const ratings={...previous};
 if(input.rating===null)delete ratings[input.itemKey];else ratings[input.itemKey]=input.rating;
 const reviewed=keys.filter(k=>['again','good','easy'].includes(ratings[k])).length;
 const done=reviewed===keys.length&&keys.length>0;
 // Preserve an independently submitted written exercise.
 const previouslySubmitted=old?.done&&(!old?.itemRatings||Boolean(old.practiceMode))||old?.writtenSubmission===true;
 const entry={...old,itemRatings:ratings,reviewedCount:reviewed,assignedCount:keys.length,done:done||Boolean(previouslySubmitted),evidence:previouslySubmitted?old.evidence:'individual learner recall ratings',writtenSubmission:Boolean(previouslySubmitted)};
 if(entry.done)entry.completedAt=old?.completedAt||now;else delete entry.completedAt;
 return entry;
}
export function privatePractice(kind,input,now){
 if(!['articulation','guided','record','questions','review'].includes(kind))return null;
 const mode=input.practiceMode;
 if(!['speaking','written','reflection'].includes(mode)||mode==='reflection'&&kind!=='review'||kind==='review'&&mode!=='reflection')return null;
 const reflection=typeof input.reflection==='string'?input.reflection.trim().slice(0,600):'';
 if(mode==='written'&&reflection.length<3||kind==='review'&&reflection.length<3)return null;
 return {done:true,practiceMode:mode,reflection,completedAt:now,evidence:mode==='speaking'?'self-reported speaking practice (no recording)':mode==='written'?'written practice (not speaking assessment)':'learner reflection (no media assessment)'};
}
export function validDailyMedia(record,day,min){
 return Boolean(record&&['audio','video'].includes(record.kind)&&(!record.mime||record.mime.startsWith(record.kind+'/'))&&typeof record.transcript==='string'&&record.transcript.trim()&&Number.isFinite(Number(record.duration))&&Number(record.duration)>=min&&Number.isFinite(Date.parse(record.createdAt))&&Date.parse(record.createdAt)>=Date.parse(day.createdAt));
}
