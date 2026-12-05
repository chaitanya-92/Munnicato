// Native app: SQLite state + original media files. Browser smoke tests use IndexedDB.
// Legacy data is copied, never cleared; existing native keys win on repeated migration.
import * as legacy from './legacyStorage.js';
const invoke=(name,args={})=>window.__TAURI__.core.invoke(name,args);
export const isNative=()=>typeof window!=='undefined'&&typeof window.__TAURI__?.core?.invoke==='function';
let opening;
const marker='native-migrated-v2';
async function nativeSave(record){
 const {blob,...value}=record;
 if(!blob){await invoke('media_metadata',{id:record.id,value});return;}
 await invoke('media_begin',{id:record.id});
 for(let offset=0;offset<blob.size;offset+=262144){const bytes=Array.from(new Uint8Array(await blob.slice(offset,offset+262144).arrayBuffer()));await invoke('media_append',{id:record.id,offset,bytes});}
 await invoke('media_commit',{id:record.id,value,size:blob.size});
}
async function ensure(){
 if(!isNative())return;
 if(!opening)opening=(async()=>{
   if(await legacy.readState(marker))return;
   const [old,records,existing]=await Promise.all([legacy.stateEntries(),legacy.listRecordings(),invoke('media_list')]);
   for(const [key,value] of old){if(typeof key==='string'&&key!==marker&&(await invoke('state_get',{key}))===null)await invoke('state_put',{key,value});}
   const ids=new Set(existing.map(x=>x.id));
   for(const record of records){if(!ids.has(record.id)){await nativeSave(record);ids.add(record.id);}}
   const after=await invoke('media_list');
   if(!records.every(x=>after.some(y=>y.id===x.id&&y.size===x.blob?.size)))throw Error('Recording migration verification failed. Legacy data is preserved.');
   await legacy.writeState(marker,true);
 })().catch(e=>{opening=undefined;throw Error('Local storage initialization failed: '+String(e));});
 return opening;
}
export async function readState(key){if(!isNative())return legacy.readState(key);await ensure();return invoke('state_get',{key});}
export async function writeState(key,value){if(!isNative())return legacy.writeState(key,value);await ensure();return invoke('state_put',{key,value});}
export async function stateEntries(){if(!isNative())return legacy.stateEntries();await ensure();return invoke('state_list');}
export async function listRecordings(){if(!isNative())return legacy.listRecordings();await ensure();return invoke('media_list');}
export async function saveRecording(record){if(!isNative())return legacy.saveRecording(record);await ensure();return nativeSave(record);}
export async function deleteRecording(id){if(!isNative())return legacy.deleteRecording(id);await ensure();return invoke('media_delete',{id});}
export async function loadRecordingBlob(record){
 if(record.blob instanceof Blob)return record.blob;
 await ensure();const parts=[];for(let offset=0;offset<record.size;offset+=262144){parts.push(new Uint8Array(await invoke('media_read',{id:record.id,offset})));}return new Blob(parts,{type:record.mime});
}
export async function createBackup(){if(!isNative())throw Error('Full backup requires the installed desktop application.');await ensure();return invoke('backup_create');}

export async function listBackups(){if(!isNative())return [];await ensure();return invoke('backup_list');}
export async function restoreBackup(name){if(!isNative())throw Error('Restore requires the desktop application.');await ensure();return invoke('backup_restore',{name});}

export async function beginDraft(value){await ensure();return invoke('draft_begin',{id:value.id,value});}
export async function appendDraft(id,offset,blob){for(let i=0;i<blob.size;i+=262144){const bytes=Array.from(new Uint8Array(await blob.slice(i,i+262144).arrayBuffer()));await invoke('media_append',{id,offset:offset+i,bytes});}return offset+blob.size;}
export async function listDrafts(){if(!isNative())return [];await ensure();return invoke('draft_list');}
export async function discardDraft(id){await ensure();return invoke('draft_discard',{id});}
export async function promoteDraft(value,recovered=false){await ensure();return invoke('draft_promote',{id:value.id,value,recovered});}

export async function notifyPractice(kind,ask=false){if(!isNative())return false;return invoke('notify_practice',{kind,ask});}
