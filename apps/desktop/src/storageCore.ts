import * as legacy from './legacyStorage.js';
import type {Recording,RecordingMetadata} from './types.ts';
type NativeBridge={core:{invoke<T>(name:string,args?:Record<string,unknown>):Promise<T>}};
type NativeWindow=Window&{__TAURI__?:NativeBridge};
const bridge=()=> (window as NativeWindow).__TAURI__;
function invoke<T>(name:string,args:Record<string,unknown>={}):Promise<T>{const native=bridge();if(!native)return Promise.reject(new Error('Native storage is unavailable.'));return native.core.invoke<T>(name,args);}
export const isNative=():boolean=>typeof window!=='undefined'&&typeof bridge()?.core.invoke==='function';
let opening:Promise<void>|undefined;
const marker='native-migrated-v2';
async function nativeSave(record:Recording):Promise<void>{
 const {blob,...value}=record;
 if(!blob){await invoke<void>('media_metadata',{id:record.id,value});return;}
 await invoke<void>('media_begin',{id:record.id});
 for(let offset=0;offset<blob.size;offset+=262144){const bytes=Array.from(new Uint8Array(await blob.slice(offset,offset+262144).arrayBuffer()));await invoke<void>('media_append',{id:record.id,offset,bytes});}
 await invoke<void>('media_commit',{id:record.id,value,size:blob.size});
}
async function ensure():Promise<void>{
 if(!isNative())return;
 if(!opening)opening=(async()=>{
   if(await legacy.readState(marker))return;
   const [old,records,existing]=await Promise.all([legacy.stateEntries() as Promise<[unknown,unknown][]>,legacy.listRecordings() as Promise<Recording[]>,invoke<RecordingMetadata[]>('media_list')]);
   for(const [key,value] of old){if(typeof key==='string'&&key!==marker&&(await invoke<unknown>('state_get',{key}))===null)await invoke<void>('state_put',{key,value});}
   const ids=new Set(existing.map(x=>x.id));
   for(const record of records){if(!ids.has(record.id)){await nativeSave(record);ids.add(record.id);}}
   const after=await invoke<RecordingMetadata[]>('media_list');
   if(!records.every(x=>after.some(y=>y.id===x.id&&y.size===x.blob?.size)))throw Error('Recording migration verification failed. Legacy data is preserved.');
   await legacy.writeState(marker,true);
 })().catch(e=>{opening=undefined;throw Error('Local storage initialization failed: '+String(e));});
 return opening;
}
// Explicit generic boundary: each feature owns its persisted schema.
export async function readState<T=unknown>(key:string):Promise<T|null|undefined>{if(!isNative())return legacy.readState(key) as Promise<T|undefined>;await ensure();return invoke<T|null>('state_get',{key});}
export async function writeState(key:string,value:unknown):Promise<void>{if(!isNative()){await legacy.writeState(key,value);return;}await ensure();return invoke<void>('state_put',{key,value});}
export async function stateEntries():Promise<[string,unknown][]> {if(!isNative())return legacy.stateEntries() as Promise<[string,unknown][]>;await ensure();return invoke<[string,unknown][]>('state_list');}
export async function listRecordings():Promise<Recording[]>{if(!isNative())return legacy.listRecordings() as Promise<Recording[]>;await ensure();return invoke<Recording[]>('media_list');}
export async function saveRecording(record:Recording):Promise<void>{if(!isNative()){await legacy.saveRecording(record);return;}await ensure();return nativeSave(record);}
export async function deleteRecording(id:string):Promise<void>{if(!isNative()){await legacy.deleteRecording(id);return;}await ensure();return invoke<void>('media_delete',{id});}
export async function loadRecordingBlob(record:Recording):Promise<Blob>{
 if(record.blob instanceof Blob)return record.blob;
 if(typeof record.size!=='number'||record.size<=0)throw Error('Recording size is unavailable.');
 await ensure();const parts:Uint8Array<ArrayBuffer>[]=[];
 for(let offset=0;offset<record.size;offset+=262144){const bytes=new Uint8Array(await invoke<number[]>('media_read',{id:record.id,offset}));if(!bytes.length)throw Error('Recording is incomplete.');parts.push(bytes);}return new Blob(parts,{type:record.mime});
}
export async function createBackup():Promise<string>{if(!isNative())throw Error('Full backup requires the installed desktop application.');await ensure();return invoke<string>('backup_create');}
export async function listBackups():Promise<string[]>{if(!isNative())return [];await ensure();return invoke<string[]>('backup_list');}
export async function restoreBackup(name:string):Promise<string>{if(!isNative())throw Error('Restore requires the desktop application.');await ensure();return invoke<string>('backup_restore',{name});}
export async function beginDraft(value:RecordingMetadata):Promise<void>{await ensure();return invoke<void>('draft_begin',{id:value.id,value});}
export async function appendDraft(id:string,offset:number,blob:Blob):Promise<number>{for(let i=0;i<blob.size;i+=262144){const bytes=Array.from(new Uint8Array(await blob.slice(i,i+262144).arrayBuffer()));await invoke<void>('media_append',{id,offset:offset+i,bytes});}return offset+blob.size;}
export async function listDrafts():Promise<RecordingMetadata[]>{if(!isNative())return [];await ensure();return invoke<RecordingMetadata[]>('draft_list');}
export async function discardDraft(id:string):Promise<void>{await ensure();return invoke<void>('draft_discard',{id});}
export async function promoteDraft(value:RecordingMetadata,recovered=false):Promise<void>{await ensure();return invoke<void>('draft_promote',{id:value.id,value,recovered});}
export async function notifyPractice(kind:'practice'|'review'|'test',ask=false):Promise<boolean>{if(!isNative())return false;return invoke<boolean>('notify_practice',{kind,ask});}

export async function exportBackup(name:string):Promise<string|null>{await ensure();return invoke<string|null>('backup_export',{name});}
export async function importBackup():Promise<string|null>{await ensure();return invoke<string|null>('backup_import');}
export async function checkStorage():Promise<string>{await ensure();return invoke<string>('storage_check');}
