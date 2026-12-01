// Editorial learning policy, not a measured frequency or proficiency ranking.
// Keep function words in the raw licensed source, not in the practice library.
const priority=`articulate concise clarify context perspective elaborate substantiate nuance pragmatic constructive prioritise prioritize accountable coherent empathy consensus trade-off resilient persuasive proactive intentional mitigate adapt reflect relevant specific assertive credible acknowledge interpret evaluate consistent compromise collaborate initiative objective resourceful considerate distinguish anticipate summarize summarise negotiate facilitate emphasize emphasise convincing approach feedback awareness precise engaging discern concede reconcile cogent succinct corroborate delineate extrapolate qualify ambiguous implicit explicit reciprocal tenable salient judicious discourse rationale inference contingency equivocal pertinent discrepancy compelling meticulous contextualize discernible transparent insight analytical`;
export const COMMUNICATION_PRIORITY=[...new Set(priority.split(/\s+/))];
const prioritySet=new Set(COMMUNICATION_PRIORITY);
const excluded=new Set(`a an the be am is are was were been being have has had having do does did done doing and or but if of to in on at by for from as with into onto upon over under out off up down through about between among before after since until during despite per via than then that this these those it its i me my mine you your yours he him his she her hers we us our ours they them their theirs itself myself yourself himself herself ourselves themselves yourselves who whom whose which what where when why how whether not no yes so very too much many more most less least any all some each every either neither both other another something anything nothing someone anyone everyone nobody somebody anybody everybody cannot can could may might shall should will would must there here also just only even still yet again already always never ever often sometimes once twice one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million billion first second third fourth fifth sixth seventh eighth ninth tenth monday tuesday wednesday thursday friday saturday sunday january february march april may june july august september october november december hello hi goodbye bye okay ok please thanks thank`.split(/\s+/));
export function isPracticeHeadword(word,rank=Infinity){
 const key=String(word).toLowerCase();
 return !excluded.has(key)&&(/^[a-z][a-z'-]{2,39}$/.test(key))&&(prioritySet.has(key)||rank>=250);
}
export function prioritizePracticeWords(items){
 const order=new Map(COMMUNICATION_PRIORITY.map((word,i)=>[word,i]));
 return [...items].sort((a,b)=>(order.get(a.id??a.word)??Infinity)-(order.get(b.id??b.word)??Infinity));
}

/** Prioritize genuinely useful communication lessons in daily assignments. The full
 * library remains available for exploration. Use consecutive blocks so all
 * preferred items recur, rather than a stride that skips entire segments. */
export function dailyCommunicationWords(items,date,count){
 const priority=items.filter(item=>prioritySet.has(String(item.id??item.word).toLowerCase())||item.editorial===true);
 const bank=priority.length>=count?priority:items;
 const day=Math.floor(Date.parse(date+'T00:00:00Z')/86400000);
 if(!bank.length||!Number.isFinite(day)||!Number.isInteger(count)||count<1)return [];
 const start=((day*count)%bank.length+bank.length)%bank.length;
 return Array.from({length:Math.min(count,bank.length)},(_,i)=>bank[(start+i)%bank.length]);
}
