import test from 'node:test';
import assert from 'node:assert/strict';
import {transferState,uploadStatus,formatUploadBytes,uploadViaServer} from '../src/lib/uploadProgress.js';
test('transfer progress reflects real bytes, clamps values, never rounds up to 100',()=>{
 assert.deepEqual(transferState(5,20),{stage:'uploading',destination:'drive',loaded:5,total:20,percent:25});
 assert.equal(transferState(999,1000).percent,99);
 assert.equal(transferState(1001,1000).percent,100);
 assert.equal(transferState(3,null,'server').percent,null);
 assert.equal(formatUploadBytes(1048576),'1.0 MB');
});
test('post-transfer processing never claims completed save',()=>{
 assert.match(uploadStatus({stage:'confirming'}),/confirmation/);
 assert.match(uploadStatus({stage:'feedback'}),/feedback/);
 assert.match(uploadStatus({stage:'server-processing'}),/processing/);
 assert.equal(uploadStatus({stage:'complete'}),'Saved to Google Drive');
});
test('multipart fallback reports measured upload and waits for server response',async()=>{
 const previous=globalThis.XMLHttpRequest;
 class FakeXHR extends EventTarget{
  upload=new EventTarget();open(method,url){assert.equal(method,'POST');assert.equal(url,'/api/recordings');}
  send(){
   this.upload.dispatchEvent(Object.assign(new Event('progress'),{loaded:25,total:100,lengthComputable:true}));
   this.upload.dispatchEvent(new Event('load'));
   this.status=201;this.response={id:'record'};
   this.dispatchEvent(new Event('load'));
  }
 }
 globalThis.XMLHttpRequest=FakeXHR;
 try{const states=[];const result=await uploadViaServer(new FormData(),{onStatus:s=>states.push(s)});
 assert.equal(result.id,'record');assert.equal(states[1].percent,25);assert.equal(states[2].stage,'server-processing');assert.equal(states[3].stage,'complete');}
 finally{globalThis.XMLHttpRequest=previous;}
});
