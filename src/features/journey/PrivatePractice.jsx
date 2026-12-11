import React,{useState} from 'react';
import AsyncButton from '../../components/ui/AsyncButton.jsx';
import {Notes,PracticeTimer} from './JourneyControls.jsx';
export default function PrivatePractice({kind,entry,save,saving,seconds=60,disabled=false}){
 const [mode,setMode]=useState(''),[reflection,setReflection]=useState(entry?.reflection||'');
 if(entry?.done)return null;
 return <section className="journey-example private-practice" aria-label="Practice without recording">
  <h3>Practise without recording</h3><p>No camera or microphone access required. Choose how you want to practise.</p>
  <div className="journey-actions"><button type="button" className="btn btn-outline btn-sm" aria-pressed={mode==='speaking'} disabled={disabled||saving} onClick={()=>setMode('speaking')}>Speak privately</button>{kind!=='articulation'&&<button type="button" className="btn btn-outline btn-sm" aria-pressed={mode==='written'} disabled={disabled||saving} onClick={()=>setMode('written')}>Write a response</button>}</div>
  {mode==='speaking'&&<><p>Practise the assigned prompt aloud. Use the timer if helpful, then confirm you have practised.</p><PracticeTimer seconds={seconds}/></>}
  {mode&&<><Notes label={mode==='written'?'Your response':'Optional note about your practice'} value={reflection} onChange={setReflection}/><AsyncButton className="btn btn-primary btn-sm" pending={saving} disabled={disabled||mode==='written'&&reflection.trim().length<3} onClick={()=>save({practiceMode:mode,reflection})}>{mode==='written'?'Save written practice':'I practised · Save'}</AsyncButton><p className="journey-meta">Saved as {mode==='written'?'written':'self-reported speaking'} practice, not an automatic speaking score.</p></>}
 </section>;
}
