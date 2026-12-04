/**
 * Private same-origin, same-tab practice handoff. No recordings, transcripts,
 * OAuth tokens or account credentials are included. Not an authorization token.
 * A caller must check the live authenticated account before consumption.
 */
const modes = ['reading','impromptu','story','persuasion','executive','interview','presentation','free'] as const;
export type PracticeMode = typeof modes[number];
export type MediaKind = 'audio'|'video';
export type RecorderRoute = 'voice'|'studio';
export interface SpeakingTopic { id:string;title:string;category:string;difficulty:string }
export interface PracticeExercise { mode:PracticeMode;label?:string;prompt?:string;speakingTopic?:SpeakingTopic }
export interface PracticeHandoff { version:1;userId:string;route:RecorderRoute;createdAt:number;exercise:PracticeExercise }
type StoragePort = Pick<Storage,'getItem'|'setItem'|'removeItem'>;
const key='munnicato:practice-handoff:v1';
const maxAge=5*60*1000;
const maxBytes=16384;
const isRecord=(v:unknown):v is Record<string,unknown>=>typeof v==='object'&&v!==null&&!Array.isArray(v);
const bounded=(v:unknown,max:number):v is string=>typeof v==='string'&&v.length<=max;
function isMode(v:unknown):v is PracticeMode {return modes.some(mode=>mode===v);}
export function decodeExercise(value:unknown):PracticeExercise|null{
 if(!isRecord(value)||!isMode(value.mode))return null;
 const exercise:PracticeExercise={mode:value.mode};
 if(value.label!==undefined){if(!bounded(value.label,200))return null;exercise.label=value.label;}
 if(value.prompt!==undefined){if(!bounded(value.prompt,8000))return null;exercise.prompt=value.prompt;}
 if(value.speakingTopic!==undefined&&value.speakingTopic!==null){
  const t=value.speakingTopic;
  if(!isRecord(t)||!bounded(t.id,128)||!t.id||!bounded(t.title,1000)||!t.title||!bounded(t.category,200)||!bounded(t.difficulty,32))return null;
  exercise.speakingTopic={id:t.id,title:t.title,category:t.category,difficulty:t.difficulty};
 }
 return exercise;
}
export function writePracticeHandoff(storage:StoragePort,userId:string,media:MediaKind,input:unknown,now=Date.now()):RecorderRoute|null{
 const exercise=decodeExercise(input);
 if(!exercise||!bounded(userId,256)||!userId||!Number.isSafeInteger(now)||now<0||(media!=='audio'&&media!=='video'))return null;
 const route:RecorderRoute=media==='audio'?'voice':'studio';
 const handoff:PracticeHandoff={version:1,userId,route,createdAt:now,exercise};
 try{
  const raw=JSON.stringify(handoff);
  if(raw.length>maxBytes)return null;
  storage.setItem(key,raw);
  return route;
 }catch{return null;}
}
export function consumePracticeHandoff(storage:StoragePort,userId:string,route:RecorderRoute,now=Date.now()):PracticeExercise|null{
 try{
  const raw=storage.getItem(key);
  if(raw===null)return null;
  // Always remove before interpreting to prevent replay or cross-account reuse.
  storage.removeItem(key);
  if(raw.length>maxBytes)return null;
  const value:unknown=JSON.parse(raw);
  if(!isRecord(value)||value.version!==1||!userId||value.userId!==userId||value.route!==route||!Number.isSafeInteger(now)||typeof value.createdAt!=='number'||!Number.isSafeInteger(value.createdAt)||value.createdAt<0||now<value.createdAt||now-value.createdAt>maxAge)return null;
  return decodeExercise(value.exercise);
 }catch{return null;}
}
export function clearPracticeHandoff(storage:StoragePort):void{
 try{storage.removeItem(key);}catch{/* Storage unavailable; the caller must not proceed with a handoff. */}
}
