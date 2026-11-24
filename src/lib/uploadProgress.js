/** Transfer percentages come from browser bytes, never elapsed time. */
export function transferState(loaded,total,destination='drive'){
 const size=Number(total);
 const sent=Number.isFinite(size)&&size>0?Math.min(size,Math.max(0,Number(loaded)||0)):Math.max(0,Number(loaded)||0);
 return {stage:'uploading',destination,loaded:sent,total:Number.isFinite(size)&&size>0?size:null,percent:Number.isFinite(size)&&size>0?Math.floor(sent*100/size):null};
}
export function uploadStatus(state){
 switch(state?.stage){
  case 'preparing':return 'Preparing recording…';
  case 'connecting':return 'Connecting to Google Drive…';
  case 'uploading':return state.destination==='server'?'Sending recording…':'Uploading to Google Drive…';
  case 'confirming':return 'Waiting for Drive confirmation…';
  case 'finalizing':return 'Saving recording details…';
  case 'feedback':return 'Finalizing recording and optional AI feedback…';
  case 'server-processing':return 'Saving to Drive and processing recording…';
  case 'complete':return 'Saved to Google Drive';
  default:return 'Preparing upload…';
 }
}
export function formatUploadBytes(bytes){
 if(!Number.isFinite(bytes)||bytes<0)return '—';
 if(bytes>=1024*1024)return (bytes/(1024*1024)).toFixed(1)+' MB';
 if(bytes>=1024)return (bytes/1024).toFixed(1)+' KB';
 return bytes+' B';
}
/** Development multipart path: browser-to-server transfer only. */
export function uploadViaServer(form,{onStatus=()=>{}}={}){
 return new Promise((resolve,reject)=>{
  const xhr=new XMLHttpRequest();
  xhr.open('POST','/api/recordings');
  xhr.responseType='json';
  xhr.timeout=240000;
  onStatus(transferState(0,null,'server'));
  xhr.upload.addEventListener('progress',event=>onStatus(transferState(event.loaded,event.lengthComputable?event.total:null,'server')));
  xhr.upload.addEventListener('load',()=>onStatus({stage:'server-processing'}));
  xhr.addEventListener('load',()=>{
   const data=xhr.response||{};
   if(xhr.status>=200&&xhr.status<300){onStatus({stage:'complete'});resolve(data);return;}
   const error=new Error(data.error||'Recording upload failed. Please retry.');
   error.httpStatus=xhr.status;error.code=data.code;error.action=data.action;error.helpUrl=data.helpUrl;
   reject(error);
  });
  xhr.addEventListener('error',()=>reject(new Error('Network error while uploading. Your local recording is still available.')));
  xhr.addEventListener('timeout',()=>reject(new Error('The upload timed out. Your local recording is still available.')));
  xhr.addEventListener('abort',()=>reject(new Error('Upload interrupted. Your local recording is still available.')));
  xhr.send(form);
 });
}
