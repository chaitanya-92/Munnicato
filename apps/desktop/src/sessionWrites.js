// Serialize writes across unmount/remount, not just inside one component.
const pending=new Map();
export function queueSessionWrite(key,write){
 const job=(pending.get(key)||Promise.resolve()).catch(()=>{}).then(write);
 pending.set(key,job);
 const clear=()=>{if(pending.get(key)===job)pending.delete(key);};job.then(clear,clear);
 return job;
}
export async function waitForSessionWrite(key){await pending.get(key);}
