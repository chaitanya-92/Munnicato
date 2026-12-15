// A turn-based microphone capture with a rolling waiting window and local VAD.
// Nothing is uploaded until a speech turn ends.
export function speechDecision({started,lastVoice,now,level,voicedMs=0},threshold=.018){
  const loud=level>=threshold;
  const voiced=voicedMs+(loud?80:0);
  const last=loud?now:lastVoice;
  const hasSpeech=voiced>=160;
  if(hasSpeech&&((now-last>=1100)||now-started>=24000))return {action:'send',lastVoice:last,voicedMs:voiced};
  if(!hasSpeech&&now-started>=9000)return {action:'restart',lastVoice:last,voicedMs:voiced};
  return {action:'wait',lastVoice:last,voicedMs:voiced};
}

export async function openCoachMic(){
  const AudioContext=window.AudioContext||window.webkitAudioContext;
  if(!AudioContext||!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error('Voice capture is unavailable in this browser. Try Chrome or use text.');
  // Create/resume before permission resolves to preserve the user gesture.
  const context=new AudioContext();
  const resume=context.resume().catch(()=>{});
  let stream;
  try{
    stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});
    await resume;
    if(context.state!=='running')await context.resume();
    const source=context.createMediaStreamSource(stream),analyser=context.createAnalyser();
    analyser.fftSize=1024;source.connect(analyser);
    stream.getAudioTracks().forEach(t=>t.enabled=false);
    return {stream,context,analyser,close(){stream.getTracks().forEach(t=>t.stop());source.disconnect();void context.close().catch(()=>{});}};
  }catch(e){stream?.getTracks().forEach(t=>t.stop());void context.close().catch(()=>{});throw e;}
}

export function captureCoachTurn(mic,{onLevel,onDone,onError}){
  const track=mic.stream.getAudioTracks()[0];
  if(!track||track.readyState!=='live')throw Error('Your microphone was disconnected. Press Speak to reconnect.');
  const mime=['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus'].find(t=>MediaRecorder.isTypeSupported(t));
  const recorder=new MediaRecorder(mic.stream,{...(mime?{mimeType:mime}:{}),audioBitsPerSecond:48000});
  const buffer=new Float32Array(mic.analyser.fftSize),chunks=[];
  let started=Date.now(),lastVoice=started,voicedMs=0,action='discard',timer,finished=false,cancelled=false;
  function finish(next='send'){
    if(finished)return;
    finished=true;action=next;clearInterval(timer);track.removeEventListener('ended',disconnected);
    if(recorder.state!=='inactive')recorder.stop();
    else track.enabled=false;
  }
  function disconnected(){cancelled=true;finish('discard');track.enabled=false;onError(new Error('Microphone disconnected. Press Speak to reconnect.'));}
  recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
  recorder.onerror=()=>{cancelled=true;finish('discard');onError(new Error('Microphone recording failed. Please try again.'));};
  recorder.onstop=()=>{
    if(cancelled||action==='discard')return;
    track.enabled=false;
    if(action==='restart'||voicedMs<160){onDone(null);return;}
    const blob=new Blob(chunks,{type:recorder.mimeType||mime||'audio/webm'});
    onDone(blob.size?blob:null);
  };
  track.enabled=true;
  try{recorder.start();}catch(e){track.enabled=false;throw e;}
  track.addEventListener('ended',disconnected,{once:true});
  timer=setInterval(()=>{
    mic.analyser.getFloatTimeDomainData(buffer);
    let sum=0;for(const v of buffer)sum+=v*v;
    const level=Math.sqrt(sum/buffer.length);
    const decision=speechDecision({started,lastVoice,now:Date.now(),level,voicedMs});
    lastVoice=decision.lastVoice;voicedMs=decision.voicedMs;
    onLevel(level,voicedMs>=160);
    if(decision.action!=='wait')finish(decision.action);
  },80);
  return {finish:()=>finish('send'),cancel(){cancelled=true;finish('discard');track.enabled=false;}};
}
