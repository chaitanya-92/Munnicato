// IndexedDB stores structured progress and original recording blobs in the app's local profile.
const databaseName='munnicato-offline-v1';
let opening;
function db() {
 if (!opening) opening = new Promise((resolve,reject)=>{
   const request=indexedDB.open(databaseName,1);
   request.onupgradeneeded=()=>{request.result.createObjectStore('state');request.result.createObjectStore('recordings',{keyPath:'id'});};
   request.onsuccess=()=>resolve(request.result);
   request.onerror=()=>{opening=undefined;reject(request.error);};
   request.onblocked=()=>{opening=undefined;reject(new Error('Close other Munnicato windows and retry.'));};
 });
 return opening;
}
async function operation(store,mode,fn) {
 const database=await db();
 return new Promise((resolve,reject)=>{
   const tx=database.transaction(store,mode);
   let result;
   const request=fn(tx.objectStore(store));
   request.onsuccess=()=>{result=request.result;};
   tx.oncomplete=()=>resolve(result);
   tx.onabort=()=>reject(tx.error||new Error('Local storage operation cancelled.'));
   tx.onerror=()=>reject(tx.error||new Error('Local storage failed.'));
 });
}
export const readState=key=>operation('state','readonly',s=>s.get(key));
export const writeState=(key,value)=>operation('state','readwrite',s=>s.put(value,key));
export const listRecordings=()=>operation('recordings','readonly',s=>s.getAll());
export const saveRecording=record=>operation('recordings','readwrite',s=>s.put(record));
export const deleteRecording=id=>operation('recordings','readwrite',s=>s.delete(id));

export async function stateEntries(){
 const database=await db();
 return new Promise((resolve,reject)=>{const tx=database.transaction('state','readonly'),req=tx.objectStore('state').openCursor(),entries=[];req.onsuccess=()=>{const cursor=req.result;if(cursor){entries.push([cursor.key,cursor.value]);cursor.continue();}};tx.oncomplete=()=>resolve(entries);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Read aborted.'));});
}
