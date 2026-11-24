import {request} from './api.js';
export async function recoverTranscript(record,onStage,onUpdate){
 let current=record;
 if(!current.transcript?.trim()){
  const audio=current.kind==='audio'||current.mime?.startsWith('audio/');
  let options={method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({consent:true})};
  if(!audio){
   onStage('Retrieving the original video…');
   const response=await fetch('/api/recordings/'+encodeURIComponent(current.id)+'/media',{credentials:'same-origin'});
   if(!response.ok)throw Error('The original video could not be retrieved.');
   const media=await response.blob();
   if(!media.size||media.size>125*1024*1024)throw Error('The video exceeds the supported recovery size.');
   const {exportEditedMedia}=await import('./videoEditing.js');
   onStage('Extracting audio locally… 0%');
   const result=await exportEditedMedia(media,{audioOnly:true,duration:Number(current.duration)},p=>onStage('Extracting audio locally… '+p+'%'));
   if(result.blob.size>3*1024*1024)throw Error('The extracted audio exceeds the 3 MB upload limit. Longer recordings require a shorter audio export.');
   const form=new FormData();form.append('consent','true');form.append('transcriptionAudio',result.blob,result.blob.type.includes('mp4')?'speech.m4a':'speech.webm');
   options={method:'POST',body:form};
  }
  onStage('Generating and saving transcript…');
  current=await request('/api/recordings/'+encodeURIComponent(current.id)+'/transcribe',options);
  onUpdate(current);
 }
 if(!current.analysis){
  onStage('Generating feedback from stored transcript…');
  current=await request('/api/recordings/'+encodeURIComponent(current.id)+'/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({consent:true})});
  onUpdate(current);
  if(!current.analysis)throw Error(current.analysisError||'Coaching is unavailable. Retry analysis when the service is ready.');
 }
 return current;
}
