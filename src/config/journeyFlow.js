// Calendar progression and practice evidence are independent. Skipping is not mastery.
export const taskResolved=entry=>Boolean(entry?.done||entry?.skipped===true);
export function taskResolutionTime(entry){return Date.parse(entry?.done?entry.completedAt:entry?.skippedAt);}
export function dateInZone(zone,now=new Date()){
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:zone||'UTC',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 const get=type=>parts.find(x=>x.type===type).value;
 return get('year')+'-'+get('month')+'-'+get('day');
}
export function canOpenNewDay(day,zone,now=new Date()){
 if(!day)return false;
 const today=dateInZone(zone,now),opened=day.openedDay|| (Number.isFinite(Date.parse(day.createdAt))?dateInZone(zone,new Date(day.createdAt)):null);
 if(!opened)return false;
 // A completed session from today remains available for revision, even if opened yesterday.
 const finished=Number.isFinite(Date.parse(day.completedAt))?dateInZone(zone,new Date(day.completedAt)):opened;
 return today>opened&&today>finished;
}
export function activityCounts(day,keys){const progress=day?.progress||{};const completed=keys.filter(k=>progress[k]?.done).length,skipped=keys.filter(k=>!progress[k]?.done&&progress[k]?.skipped===true).length;return {completed,skipped,pending:keys.length-completed-skipped};}
export function setTaskSkipped(entry,skip,now){
 if(entry?.done)return entry;
 if(skip)return entry?.skipped?entry:{...entry,done:false,skipped:true,skippedAt:now};
 if(!entry?.skipped)return entry;
 const {skipped,skippedAt,...rest}=entry;return Object.keys(rest).some(k=>k!=='done')?rest:undefined;
}
export function closeTrainingDay(day,keys,now){const counts=activityCounts(day,keys);return {...day,closedAt:now,dayOutcome:counts.completed===keys.length?'completed':counts.completed||counts.skipped||day.speakingRounds?.length||day.reviewDeck?.some(c=>c.reviewedOn===day.number)||keys.some(k=>day.progress?.[k]?.reviewedCount>0)?'partial':'missed',closedCounts:counts};}
