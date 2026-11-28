import React,{useEffect,useState} from 'react';
import {Mic,Square} from 'lucide-react';
import {Panel} from '../../components/ui/Panel.jsx';
import SectionHeading from '../../components/ui/SectionHeading.jsx';
import AsyncButton from '../../components/ui/AsyncButton.jsx';
import InlineError from '../../components/ui/InlineError.jsx';
import usePracticeCapture from './usePracticeCapture.js';
import {voiceMeasurements} from '../../lib/voiceMeasurements.js';
const initial={db:null,pitch:null,history:[],wave:[]};
export default function VoiceMonitor(){
 const capture=usePracticeCapture(),[reading,setReading]=useState(initial),[error,setError]=useState('');
 useEffect(()=>{
  const stream=capture.stream;if(!stream)return;
  const AudioContext=window.AudioContext||window.webkitAudioContext;
  let context,source,analyser,timer,active=true;
  try{if(!AudioContext)throw Error('Voice monitoring is not supported.');
   context=new AudioContext();source=context.createMediaStreamSource(stream);analyser=context.createAnalyser();analyser.fftSize=2048;source.connect(analyser);
   const samples=new Float32Array(analyser.fftSize);
   context.resume().catch(()=>{if(active){setError('Audio monitoring could not start. Stop the monitor and try again.');}});
   timer=setInterval(()=>{if(document.hidden||context.state!=='running')return;analyser.getFloatTimeDomainData(samples);const value=voiceMeasurements(samples,context.sampleRate);
   const wave=Array.from({length:100},(_,i)=>samples[Math.floor(i*samples.length/100)]);
   setReading(old=>({...value,wave,history:[...old.history,value.pitch].slice(-80)}));},200);
  }catch(cause){setError(cause.message);}
  return()=>{active=false;clearInterval(timer);source?.disconnect();analyser?.disconnect();context?.close().catch(()=>{});};
 },[capture.stream]);
 function stop(){capture.stop();setReading(initial);}
 const points=reading.wave.map((x,i)=>(i*3.2).toFixed(1)+','+(40-x*36).toFixed(1)).join(' ');
 const pitch=reading.history.map((x,i)=>x==null?null:{x:i*4,y:100-(Math.min(450,Math.max(65,x))-65)*100/385});
 return <Panel className="training-panel"><SectionHeading title="Live voice monitor" description="Observe your voice at a comfortable speaking level. No audio is uploaded."/>
 <div className="training-actions">{capture.stream?<button className="btn btn-outline btn-sm" onClick={stop}><Square size={15}/> Stop monitor</button>:<AsyncButton className="btn btn-primary btn-sm" icon={Mic} pending={capture.pending} pendingLabel="Waiting for microphone…" onClick={()=>{setError('');capture.start('microphone');}}>Enable microphone</AsyncButton>}</div>
 <InlineError message={capture.error||error}/>
 <div className="training-metrics"><Panel><small>Estimated pitch</small><strong>{reading.pitch??'—'} {reading.pitch?'Hz':''}</strong></Panel><Panel><small>Digital mic level</small><strong>{reading.db===null?'—':Math.round(reading.db)+' dBFS'}</strong></Panel></div>
 <div className="training-chart"><span>Live waveform</span><svg viewBox="0 0 320 80" role="img" aria-label="Microphone waveform"><path d="M0 40H320" stroke="currentColor" opacity=".2"/>{points&&<polyline points={points} fill="none" stroke="currentColor" strokeWidth="1.5"/>}</svg></div>
 <div className="training-chart"><span>Estimated pitch history · last 16 seconds</span><svg viewBox="0 0 320 100" role="img" aria-label="Estimated pitch history">{[0,50,100].map(y=><path key={y} d={'M0 '+y+'H320'} stroke="currentColor" opacity=".15"/>)}{pitch.map((p,i)=>p&&i>0&&pitch[i-1]?<line key={i} x1={pitch[i-1].x} y1={pitch[i-1].y} x2={p.x} y2={p.y} stroke="currentColor" strokeWidth="2"/>:p?<circle key={i} cx={p.x} cy={p.y} r="1.5" fill="currentColor"/>:null)}</svg></div>
 <p className="pron-muted">Pitch is approximate and shown only for sufficiently periodic sound. dBFS measures digital signal level, not physical loudness. Silence and noise may produce no pitch estimate. Neither value is a pronunciation score. Stop if speaking feels uncomfortable.</p></Panel>;
}
