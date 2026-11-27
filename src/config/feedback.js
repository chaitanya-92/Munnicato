export const FEEDBACK_CATEGORIES={bug:'Bug report',feature:'Feature request',suggestion:'Suggestion',experience:'General experience',other:'Other'};
export const FEEDBACK_STATUSES={new:'New',reviewing:'Under review',resolved:'Resolved',closed:'Closed'};
export const FEEDBACK_AREAS={general:'General',studio:'Video Studio',voice:'Voice Recorder',recordings:'Recording review',grammar:'Grammar',vocabulary:'Vocabulary',pronunciation:'Pronunciation',questions:'Better Questions',daily:'Daily Practice',account:'Account & sign-in',other:'Other'};
export function validateFeedback(input){
 if(!input||typeof input!=='object')return null;
 const {category,area,rating,requestId}=input;
 const title=typeof input.title==='string'?input.title.trim():'';
 const message=typeof input.message==='string'?input.message.trim():'';
 if(!Object.hasOwn(FEEDBACK_CATEGORIES,category)||!Object.hasOwn(FEEDBACK_AREAS,area)||title.length<3||title.length>100||message.length<10||message.length>2000||!(rating===null||Number.isInteger(rating)&&rating>=1&&rating<=5)||typeof requestId!=='string'||!/^[a-f0-9-]{36}$/i.test(requestId))return null;
 return {category,area,rating,title,message,requestId};
}
export const validFeedbackStatus=value=>typeof value==='string'&&Object.hasOwn(FEEDBACK_STATUSES,value);
