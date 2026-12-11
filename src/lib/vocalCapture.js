export const AUDIO_PROFILES=Object.freeze({
 speech:{label:'Clear speech',description:'Reduce background noise and echo; automatic level control for conversation.',noise:true,echo:true,gain:true,bitrate:96000},
 clean:{label:'Clean vocals',description:'Reduce background noise without automatic gain or echo cancellation. Browser noise suppression may affect sustained notes.',noise:true,echo:false,gain:false,bitrate:192000},
 natural:{label:'Natural vocals',description:'Preserve singing dynamics and sustained notes; request all browser speech processing off.',noise:false,echo:false,gain:false,bitrate:192000}
});
export const normalizeAudioProfile=id=>Object.hasOwn(AUDIO_PROFILES,id)?id:'speech';
export function audioConstraints(id='speech',deviceId=''){
 const p=AUDIO_PROFILES[normalizeAudioProfile(id)];
 return {echoCancellation:p.echo,noiseSuppression:p.noise,autoGainControl:p.gain,channelCount:{ideal:1},sampleRate:{ideal:48000},...(deviceId?{deviceId:{exact:deviceId}}:{})};
}
export function captureOptions(id,mimeType,videoBitsPerSecond){
 return {...(mimeType?{mimeType}:{}),audioBitsPerSecond:AUDIO_PROFILES[normalizeAudioProfile(id)].bitrate,...(videoBitsPerSecond?{videoBitsPerSecond}:{})};
}
export function captureDetails(stream,id){
 const settings=stream?.getAudioTracks()?.[0]?.getSettings?.()||{},p=AUDIO_PROFILES[normalizeAudioProfile(id)];
 const flags=[['noiseSuppression','Noise reduction',p.noise],['echoCancellation','Echo cancellation',p.echo],['autoGainControl','Auto gain',p.gain]];
 return {sampleRate:settings.sampleRate||null,flags:flags.map(([key,label,requested])=>({label,requested,actual:typeof settings[key]==='boolean'?settings[key]:null})),mismatch:flags.some(([key,,requested])=>typeof settings[key]==='boolean'&&settings[key]!==requested)};
}
export function peakDb(samples){let peak=0;for(const sample of samples)peak=Math.max(peak,Math.abs(sample));return peak?Math.max(-60,20*Math.log10(peak)):-60;}
export function wavFromChannels(channels,sampleRate){
 if(!channels.length||!channels[0].length||!Number.isFinite(sampleRate)||sampleRate<=0||channels.some(c=>c.length!==channels[0].length))throw Error('Invalid PCM audio');
 const count=channels.length,frames=channels[0].length,bytes=frames*count*2;
 if(bytes>0xffffffff-36)throw Error('Audio is too large for WAV export');
 const buffer=new ArrayBuffer(44+bytes),view=new DataView(buffer);
 const str=(offset,value)=>{for(let i=0;i<value.length;i++)view.setUint8(offset+i,value.charCodeAt(i));};
 str(0,'RIFF');view.setUint32(4,36+bytes,true);str(8,'WAVE');str(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,count,true);view.setUint32(24,sampleRate,true);view.setUint32(28,sampleRate*count*2,true);view.setUint16(32,count*2,true);view.setUint16(34,16,true);str(36,'data');view.setUint32(40,bytes,true);
 let offset=44;for(let i=0;i<frames;i++)for(const ch of channels){const x=Math.max(-1,Math.min(1,Number.isFinite(ch[i])?ch[i]:0));view.setInt16(offset,Math.round(x*(x<0?32768:32767)),true);offset+=2;}
 return buffer;
}
export async function vocalWav(blob,{polish=false}={}){
 const Context=globalThis.AudioContext||globalThis.webkitAudioContext;
 if(!Context)throw Error('WAV export is not supported in this browser.');
 const context=new Context({sampleRate:48000});
 try{
  let buffer=await context.decodeAudioData(await blob.arrayBuffer());
  if(polish){
   const Offline=globalThis.OfflineAudioContext||globalThis.webkitOfflineAudioContext;
   if(!Offline)throw Error('Local vocal polish is unavailable.');
   const render=new Offline(buffer.numberOfChannels,buffer.length,buffer.sampleRate);
   const source=render.createBufferSource();source.buffer=buffer;
   const highpass=render.createBiquadFilter();highpass.type='highpass';highpass.frequency.value=60;highpass.Q.value=.707;
   const compressor=render.createDynamicsCompressor();compressor.threshold.value=-18;compressor.knee.value=18;compressor.ratio.value=2;compressor.attack.value=.012;compressor.release.value=.22;
   source.connect(highpass).connect(compressor).connect(render.destination);source.start();buffer=await render.startRendering();
  }
  return new Blob([wavFromChannels(Array.from({length:buffer.numberOfChannels},(_,i)=>buffer.getChannelData(i)),buffer.sampleRate)],{type:'audio/wav'});
 }finally{await context.close().catch(()=>{});}
}
