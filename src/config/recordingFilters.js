export const RECORDING_SORT_OPTIONS = [{value:'newest',label:'Newest'},{value:'oldest',label:'Oldest'},{value:'title',label:'Title'},{value:'longest',label:'Longest'}];
export const RECORDING_FEEDBACK_OPTIONS = [{value:'all',label:'All sessions'},{value:'available',label:'With scores'},{value:'unavailable',label:'No scores'}];
export function sortRecordings(records,sort) {
  return [...records].sort((a,b)=>sort==='title'?String(a.title||'').localeCompare(String(b.title||'')):sort==='longest'?(Number(b.duration)||0)-(Number(a.duration)||0):sort==='oldest'?new Date(a.createdAt)-new Date(b.createdAt):new Date(b.createdAt)-new Date(a.createdAt));
}

export const RECORDING_PAGE_SIZE = 12;
