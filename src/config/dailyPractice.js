export const DEFAULT_GOALS = Object.freeze({videos:4,questions:10,words:10,phrases:5,mouthMinutes:10,grammar:5});
export const GOAL_LIMITS = Object.freeze({videos:[1,10],questions:[1,30],words:[1,30],phrases:[1,20],mouthMinutes:[5,20],grammar:[1,10]});
export function normalizeGoals(input={}) {
  return Object.fromEntries(Object.entries(GOAL_LIMITS).map(([key,[min,max]])=>{
    const value=Number(input?.[key]);
    return [key,Number.isInteger(value)&&value>=min&&value<=max?value:DEFAULT_GOALS[key]];
  }));
}
export function dailySelection(items,date,count,stride=30) {
  if(!items.length)return [];
  const n=Math.floor(Date.parse(date+'T00:00:00Z')/86400000);
  if(!Number.isFinite(n))return [];
  const start=((n*stride)%items.length+items.length)%items.length;
  return Array.from({length:Math.min(count,items.length)},(_,i)=>items[(start+i)%items.length]);
}
export function videoProgress(records,date) {
  const video=records.filter(r=>!(r.kind==='audio'||r.mime?.startsWith('audio/'))&&Number.isFinite(Date.parse(r.createdAt))&&localDay(new Date(r.createdAt))===date);
  return {complete:video.filter(r=>Number(r.duration)>=300).length,seconds:video.reduce((sum,r)=>sum+Math.max(0,Number(r.duration)||0),0),total:video.length};
}
export function localDay(date=new Date()) {return date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0');}

export function normalizeSkippedGoals(input){return Array.isArray(input)?[...new Set(input.filter(k=>Object.hasOwn(DEFAULT_GOALS,k)))]:[];}
export function toggleSkippedGoal(input,id,skip){const set=new Set(normalizeSkippedGoals(input));if(Object.hasOwn(DEFAULT_GOALS,id)){if(skip)set.add(id);else set.delete(id);}return [...set];}
