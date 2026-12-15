import {request} from '../../lib/api.js';

const ENDPOINT='wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained';
const WORKLET_URL=new URL('./gemini-pcm-worklet.js',import.meta.url).href;
export const geminiSupported=()=>typeof window!=='undefined'&&Boolean((window.AudioContext||window.webkitAudioContext)&&window.AudioWorkletNode&&navigator.mediaDevices?.getUserMedia&&window.WebSocket);
export function pcmBase64(buffer){
  const bytes=new Uint8Array(buffer);let binary='';
  for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
  return btoa(binary);
}
export function decodePcm(base64){
  const binary=atob(base64),bytes=new Uint8Array(binary.length);
  for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
  const view=new DataView(bytes.buffer),samples=new Float32Array(Math.floor(bytes.length/2));
  for(let i=0;i<samples.length;i++)samples[i]=view.getInt16(i*2,true)/32768;
  return samples;
}
export function joinTranscript(previous,chunk){
  if(typeof chunk!=='string'||!chunk)return previous;
  return (previous+chunk).slice(0,20000);
}

// Direct native speech streaming; only the ephemeral token passes through our backend.
export function createGeminiSession({coach,mode,level,memory=false,muted=false,onPhase,onLevel,onMic,onText,onPartial,onError,onEnd,onVoiceLevel=()=>{},recordKind=null,cameraStream=null,onRecording=()=>{},onRecordingError=()=>{}}){
  if(!geminiSupported())throw Error('Gemini Live requires a browser with microphone and AudioWorklet support.');
  const AudioContext=window.AudioContext||window.webkitAudioContext;
  const context=new AudioContext();
  const abort=new AbortController();
  const sources=new Set();
  let recorder=null,recordStarted=0,recordParts=[],mix=null;
  if(recordKind){
    try{
      mix=context.createMediaStreamDestination();
      const tracks=[...mix.stream.getAudioTracks(),...(recordKind==='video'?cameraStream?.getVideoTracks()||[]:[])];
      if(recordKind==='video'&&!tracks.some(t=>t.kind==='video'))throw Error('Camera is required for video recording.');
      const types=recordKind==='video'?['video/webm;codecs=vp8,opus','video/mp4','video/webm']:['audio/webm;codecs=opus','audio/mp4','audio/webm'];
      const mimeType=types.find(t=>MediaRecorder.isTypeSupported(t));
      if(!mimeType)throw Error('Recording format is unavailable in this browser.');
      recorder=new MediaRecorder(new MediaStream(tracks),{mimeType,audioBitsPerSecond:64000,...(recordKind==='video'?{videoBitsPerSecond:400000}:{})});
      recorder.ondataavailable=e=>{if(e.data.size)recordParts.push(e.data);};
      recorder.onstop=()=>{const blob=new Blob(recordParts,{type:recorder.mimeType});recordParts=[];mix.stream.getTracks().forEach(t=>t.stop());cameraStream?.getTracks().forEach(t=>t.stop());if(blob.size)onRecording({blob,kind:recordKind,duration:Math.max(1,Math.round((Date.now()-recordStarted)/1000))});else onRecordingError('No recording data was captured.');};
      recorder.onerror=()=>onRecordingError('Call recording failed.');
    }catch(e){mix?.stream.getTracks().forEach(t=>t.stop());cameraStream?.getTracks().forEach(t=>t.stop());void context.close();throw e;}
  }
  const output=context.createAnalyser();output.fftSize=256;output.connect(context.destination);if(mix)output.connect(mix);
  const voiceSamples=new Float32Array(output.fftSize);
  const voiceMeter=setInterval(()=>{if(!sources.size){onVoiceLevel(0);return;}output.getFloatTimeDomainData(voiceSamples);let sum=0;for(const v of voiceSamples)sum+=v*v;onVoiceLevel(Math.min(1,Math.sqrt(sum/voiceSamples.length)*4));},40);
  let socket,stream,input,worklet,silent,closed=false,connected=false,muting=muted,setupTimer,tokenTimer,playhead=0,userText='',coachText='',receiving=false,ended=false,messageQueue=Promise.resolve(),micPromise=null;
  const phase=()=>onPhase(sources.size||receiving?'speaking':muting?'ready':'listening');
  const send=payload=>{if(socket?.readyState!==WebSocket.OPEN)return false;socket.send(JSON.stringify(payload));return true;};
  const stopPlayback=()=>{for(const node of sources){try{node.stop();}catch{}node.disconnect();}sources.clear();playhead=0;receiving=false;};
  function flushUser(){if(userText.trim())onText('user',userText.trim());userText='';}
  function flushCoach(){if(coachText.trim())onText('assistant',coachText.trim());coachText='';}
  function close(){
    if(closed)return;closed=true;connected=false;if(recorder?.state==='recording')recorder.stop();else{mix?.stream.getTracks().forEach(t=>t.stop());cameraStream?.getTracks().forEach(t=>t.stop());if(recorder&&!recordStarted)onRecordingError('Call ended before recording started.');}clearTimeout(setupTimer);clearTimeout(tokenTimer);abort.abort();clearInterval(voiceMeter);onVoiceLevel(0);output.disconnect();
    if(socket){socket.onopen=socket.onmessage=socket.onerror=socket.onclose=null;try{socket.close(1000,'Session ended');}catch{}}
    if(worklet){worklet.port.onmessage=null;worklet.disconnect();}input?.disconnect();silent?.disconnect();
    stream?.getTracks().forEach(t=>t.stop());stopPlayback();void context.close().catch(()=>{});
    onLevel(0);onMic(false);
  }
  function finish(message){
    if(closed||ended)return;ended=true;flushUser();flushCoach();close();onPartial('');onEnd(message);
  }
  function playback(data,mime){
    if(closed)return;
    const samples=decodePcm(data);if(!samples.length)return;
    const rate=Number(/rate=(\d+)/.exec(mime||'')?.[1])||24000;
    if(rate<8000||rate>48000)return;
    const buffer=context.createBuffer(1,samples.length,rate);buffer.copyToChannel(samples,0);
    const node=context.createBufferSource();node.buffer=buffer;node.connect(output);
    const start=Math.max(context.currentTime+.035,playhead);playhead=start+buffer.duration;sources.add(node);
    node.onended=()=>{sources.delete(node);node.disconnect();if(!closed)phase();};
    node.start(start);onPhase('speaking');
  }
  async function enableMic(){
    if(closed||muting)return;
    if(micPromise)return micPromise;
    if(stream){stream.getAudioTracks().forEach(t=>t.enabled=true);worklet?.port.postMessage(true);onMic(true);if(connected)phase();return;}
    micPromise=(async()=>{
      let device;
      try{
        device=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1},video:false});
        if(closed){device.getTracks().forEach(t=>t.stop());return;}
        await context.audioWorklet.addModule(WORKLET_URL);
        if(closed){device.getTracks().forEach(t=>t.stop());return;}
        stream=device;input=context.createMediaStreamSource(stream);if(mix)input.connect(mix);
        worklet=new AudioWorkletNode(context,'gemini-pcm',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1]});
        silent=context.createGain();silent.gain.value=0;input.connect(worklet);worklet.connect(silent);silent.connect(context.destination);
        stream.getAudioTracks().forEach(t=>{t.enabled=!muting;t.onended=()=>{if(!closed)finish('Microphone disconnected. Start a new session or choose Groq.');};});
        worklet.port.postMessage(!muting);
        worklet.port.onmessage=e=>{
          if(closed||muting||!connected)return;
          const samples=new Int16Array(e.data);let sum=0;for(const sample of samples)sum+=(sample/32768)**2;
          onLevel(Math.min(100,Math.round(Math.sqrt(sum/samples.length)*500)));
          if(socket.bufferedAmount>256000)return;
          send({realtimeInput:{audio:{mimeType:'audio/pcm;rate=16000',data:pcmBase64(e.data)}}});
        };
        onMic(!muting);if(connected)phase();
      }catch(e){device?.getTracks().forEach(t=>t.stop());stream=null;if(!closed){muting=true;onMic(false);onLevel(0);onError(e.name==='NotAllowedError'?'Microphone permission denied. Allow microphone access and unmute, or type a reply.':'Microphone unavailable. Try unmuting again or use text.');if(connected)phase();}}
    })().finally(()=>{micPromise=null;});
    return micPromise;
  }
  function setMuted(value){
    muting=Boolean(value);
    if(closed)return;
    if(muting){stream?.getAudioTracks().forEach(t=>t.enabled=false);worklet?.port.postMessage(false);if(connected)send({realtimeInput:{audioStreamEnd:true}});onLevel(0);onMic(false);if(connected)phase();}
    else{void enableMic();}
  }
  function sendText(text){
    if(!connected||closed||!text.trim())return false;
    flushUser();flushCoach();onText('user',text.trim());send({realtimeInput:{text:text.trim()}});return true;
  }
  async function handle(event){
    if(closed)return;
    const raw=typeof event.data==='string'?event.data:await event.data.text();
    if(closed)return;const msg=JSON.parse(raw);
    if(Object.hasOwn(msg,'setupComplete')){
      clearTimeout(setupTimer);connected=true;if(recorder&&recorder.state==='inactive'){recordStarted=Date.now();recorder.start(1000);}
      send({realtimeInput:{text:'Begin the practice session now. Briefly introduce yourself and ask the first spoken practice question.'}});
      onPhase('thinking');return;
    }
    if(msg.goAway){finish('Gemini has reached its connection limit. Start another session to continue.');return;}
    const data=msg.serverContent;if(!data)return;
    if(data.interrupted){stopPlayback();flushCoach();onPartial('');phase();}
    if(data.inputTranscription?.text){userText=joinTranscript(userText,data.inputTranscription.text);onPartial(userText);}
    else if(data.interimInputTranscription?.text)onPartial(data.interimInputTranscription.text);
    if(data.outputTranscription?.text){flushUser();coachText=joinTranscript(coachText,data.outputTranscription.text);onPartial('');}
    for(const part of data.modelTurn?.parts||[]){
      if(part.inlineData?.data&&String(part.inlineData.mimeType||'').startsWith('audio/')){flushUser();receiving=true;playback(part.inlineData.data,part.inlineData.mimeType);}
    }
    if(data.generationComplete){receiving=false;phase();}
    if(data.turnComplete){flushUser();flushCoach();onPartial('');receiving=false;phase();}
  }
  // Resume on the initiating click; permission can be requested at the same time.
  const resume=context.resume();
  if(!muting)void enableMic();
  tokenTimer=setTimeout(()=>finish('Gemini Live connection timed out. Try again or choose Groq.'),25000);
  void (async()=>{
    try{
      await resume;
      const data=await request('/api/live-coach/gemini-token',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({coach,mode,level,memory}),signal:abort.signal});
      if(closed)return;
      if(!data.token||!data.setup)throw Error('Gemini session token is unavailable.');
      clearTimeout(tokenTimer);
      socket=new WebSocket(ENDPOINT+'?access_token='+encodeURIComponent(data.token));
      setupTimer=setTimeout(()=>finish('Gemini Live did not connect. Check model access and try again.'),15000);
      socket.onopen=()=>{if(!closed)send({setup:data.setup});};
      socket.onmessage=event=>{messageQueue=messageQueue.then(()=>handle(event)).catch(()=>finish('Gemini Live returned an unexpected response. Start a new session.'));};
      socket.onerror=()=>finish('Gemini Live connection failed. Check your network or choose Groq.');
      socket.onclose=event=>{if(!closed)finish(event.code===1008?'Gemini Live session ended or reached a provider limit. Start a new session.':'Gemini Live disconnected. Start a new session or choose Groq.');};
    }catch(e){if(!closed)finish(e.message||'Unable to start Gemini Live.');}
  })();
  return {close,flush(){flushUser();flushCoach();},setMuted,sendText,interrupt(){stopPlayback();if(connected)phase();}};
}
