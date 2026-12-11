import React,{useEffect,useRef,useState} from 'react';
import {AUDIO_PROFILES,captureDetails,peakDb,vocalWav} from '../../lib/vocalCapture.js';
import SelectControl from './SelectControl.jsx';
import './VocalCaptureControls.css';
export function VocalProfile({value='speech',onChange,disabled,stream,deviceId,onDeviceChange,devices=[],duration,onDurationChange}){
 const details=stream?captureDetails(stream,value):null;
 return <details className="vocal-settings"><summary>Audio quality · {AUDIO_PROFILES[value]?.label||'Clear speech'}</summary>
 <div className="vocal-settings-grid"><span>Recording mode</span><SelectControl label="Recording mode" value={value} options={Object.entries(AUDIO_PROFILES).map(([value,p])=>({value,label:p.label}))} onChange={onChange} disabled={disabled}/>
 {onDeviceChange&&<><span>Microphone</span><SelectControl label="Recording microphone" value={deviceId||''} options={[{value:'',label:'System default'},...devices.filter(x=>x.deviceId).map((x,i)=>({value:x.deviceId,label:x.label||'Microphone '+(i+1)}))]} onChange={onDeviceChange} disabled={disabled}/></>}
 {onDurationChange&&<><span>Recording limit</span><SelectControl label="Recording limit" value={duration} options={[300,600,900].map(value=>({value,label:value/60+' minutes'}))} onChange={onDurationChange} disabled={disabled}/></>}
 </div><p>{AUDIO_PROFILES[value]?.description}</p><p>48 kHz mono requested · {AUDIO_PROFILES[value]?.bitrate/1000} kbps target. Use headphones for backing tracks and prefer a built-in or wired USB microphone.</p>
 {details&&<p role="status">{details.sampleRate?details.sampleRate/1000+' kHz reported · ':''}{details.flags.map(x=>x.label+': '+(x.actual===null?'unreported':x.actual?'on':'off')).join(' · ')}{details.mismatch?' · Browser did not match all requested settings.':''}</p>}
 </details>;
}
export function VocalPeakMeter({stream,active}){
 const bar=useRef(null),label=useRef(null);useEffect(()=>{if(!active||!stream?.getAudioTracks().length)return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;let ctx,source,analyser,frame=0,live=true,last=0;try{ctx=new C();source=ctx.createMediaStreamSource(stream);analyser=ctx.createAnalyser();analyser.fftSize=1024;source.connect(analyser);const samples=new Float32Array(analyser.fftSize);const tick=time=>{if(!live)return;frame=requestAnimationFrame(tick);if(time-last<100)return;last=time;analyser.getFloatTimeDomainData(samples);const db=peakDb(samples);if(bar.current){bar.current.style.width=(Math.min(1,(db+60)/60)*100)+'%';bar.current.dataset.hot=String(db>=-1);}if(label.current)label.current.textContent=db>=-1?'Near clipping · move back':Math.round(db)+' dBFS peak';};void ctx.resume().catch(()=>{});frame=requestAnimationFrame(tick);}catch{}return()=>{live=false;cancelAnimationFrame(frame);source?.disconnect();analyser?.disconnect();ctx?.close().catch(()=>{});};},[stream,active]);
 if(!active)return null;return <div className="vocal-meter"><span ref={label}>Checking microphone level…</span><div className="vocal-meter-track"><i ref={bar}/></div><small>Aim for peaks around −12 to −6 dBFS.</small></div>;
}
export function VocalExport({blob}){
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[result,setResult]=useState(null);
 const generation=useRef(0);useEffect(()=>{generation.current++;setResult(null);setError('');setBusy(false);return()=>{generation.current++;};},[blob]);useEffect(()=>{if(!result)return;return()=>URL.revokeObjectURL(result.url);},[result]);
 const exportWav=async polish=>{if(busy||!blob)return;const id=generation.current;setBusy(true);setError('');try{const wav=await vocalWav(blob,{polish});if(id===generation.current)setResult({url:URL.createObjectURL(wav),polish});}catch(e){if(id===generation.current)setError(e.message);}finally{if(id===generation.current)setBusy(false);}};
 if(!blob)return null;return <div className="vocal-export"><p><strong>Vocal export</strong> · No transcription or upload required. WAV is decoded from the browser recording; it does not restore lost codec detail.</p><div><button className="btn btn-outline btn-sm" disabled={busy} onClick={()=>exportWav(false)}>Prepare WAV</button><button className="btn btn-outline btn-sm" disabled={busy} onClick={()=>exportWav(true)}>Prepare polished WAV</button></div><small>Optional polish: low rumble filter + gentle compression. Original take stays unchanged.</small>{busy&&<p role="status">Preparing audio locally…</p>}{error&&<p role="alert">{error}</p>}{result&&<><audio controls src={result.url}/><a className="btn btn-primary btn-sm" href={result.url} download={result.polish?'munnicato-vocal-polished.wav':'munnicato-vocal.wav'}>Download {result.polish?'polished ':'unpolished '}WAV</a></>}</div>;
}
