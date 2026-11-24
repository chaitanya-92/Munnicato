import { totalScore } from '../../lib/format.js';
export const INSIGHT_METRICS = [
  {value:'score',label:'Text coaching score',unit:'/100',read:r=>totalScore(r.analysis),detail:'Subjective AI feedback based on the transcript. Not an audio or body-language score.'},
  {value:'pace',label:'Speaking pace',unit:'wpm',read:r=>r.metrics?.wordsPerMinute,detail:'Estimated from transcript word count and recorded duration. Faster is not necessarily better.'},
  {value:'fillers',label:'Filler rate',unit:'/100 words',read:r=>r.metrics?.fillerPer100Words,detail:'Detected filler expressions per 100 transcript words. Compare similar practice tasks.'},
  {value:'duration',label:'Session duration',unit:'s',read:r=>r.duration,detail:'Actual stored recording duration, in seconds.'},
];
export const TIME_RANGES = [{value:'7',label:'7 days'},{value:'30',label:'30 days'},{value:'all',label:'All time'}];
export function metricPoints(records, metric, range, now = Date.now()) {
  const cutoff = range === 'all' ? -Infinity : now - Number(range)*86400000;
  return records.map(r=>({id:r.id,title:r.title,date:new Date(r.createdAt).getTime(),value:metric.read(r)})).filter(p=>Number.isFinite(p.date)&&p.date>=cutoff&&Number.isFinite(p.value)&&p.value>=0).sort((a,b)=>a.date-b.date);
}
export function formatPracticeTime(seconds) {
  const n=Math.max(0,Math.floor(Number(seconds)||0));
  return n<60?n+' sec':n<3600?Math.floor(n/60)+'m '+n%60+'s':Math.floor(n/3600)+'h '+Math.floor(n%3600/60)+'m';
}
