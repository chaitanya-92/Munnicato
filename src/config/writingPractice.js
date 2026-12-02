// Written language responses only. Do not include journal or recording reflections.
export const WRITING_FIELDS={vocabulary:['reflection'],expressions:['reflection'],grammar:['sentence'],questions:['question','followup','response']};
export const WRITING_LABELS={reflection:'Your response',sentence:'Your sentence',question:'Opening question',followup:'Follow-up',response:'Response'};
export function writingValues(kind,input){
 const keys=WRITING_FIELDS[kind];if(!Array.isArray(keys))return null;
 const values={};
 for(const key of keys){const value=input?.[key];if(typeof value!=='string'||value.length>600||value.trim().length<3)return null;values[key]=value.trim();}
 return values;
}
// Analysis may target one conversation turn, but saving still requires all fields.
export function writingAnalysisValues(kind,input,field){
 if(field===undefined||field===null)return writingValues(kind,input);
 if(kind!=='questions'||!WRITING_FIELDS.questions.includes(field)||!input||Object.keys(input).length!==1||!Object.hasOwn(input,field))return null;
 const value=input[field];
 return typeof value==='string'&&value.trim().length>=3&&value.length<=600?{[field]:value.trim()}:null;
}
export function writingChanged(kind,entry,input){
 const values=writingValues(kind,input);return Boolean(values&&Object.entries(values).some(([key,value])=>value!==(entry?.[key]||'').trim()));
}
export function writingRevision(entry){return entry?.writingUpdatedAt||entry?.completedAt||null;}
export function writingSavePayload(kind,entry,input){
 return {...input,...(entry?.done?{editWriting:true,expectedRevision:writingRevision(entry)}:{})};
}
export function reviseWriting(kind,entry,input,now){
 if(!entry?.done||input?.editWriting!==true)return null;
 const values=writingValues(kind,input);
 if(!values||input.expectedRevision!==writingRevision(entry))return null;
 if(!writingChanged(kind,entry,values))return entry;
 return {...entry,...values,writingUpdatedAt:now};
}
