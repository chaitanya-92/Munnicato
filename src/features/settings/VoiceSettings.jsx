import React,{useEffect,useState} from 'react';
import {Volume2,Check} from 'lucide-react';
import SelectControl from '../../components/ui/SelectControl.jsx';
import {isStandardGoogleVoice,googleUtterance,selectGoogleVoice} from '../../lib/googleVoices.js';
import {readPreference} from '../../lib/browserStorage.js';
import {DELIVERY_OPTIONS} from '../../config/speechDelivery.js';
const VOICE_KEY='munnicato-pronunciation-voice', DELIVERY_KEY='munnicato-pronunciation-delivery';
const readSaved=()=>({uri:readPreference(VOICE_KEY,'auto'),delivery:readPreference(DELIVERY_KEY,'natural')});
export default function VoiceSettings(){
 const [voices,setVoices]=useState([]),[saved,setSaved]=useState(readSaved),[draft,setDraft]=useState(readSaved),[error,setError]=useState(''),[confirmed,setConfirmed]=useState(false);
 const dirty=draft.uri!==saved.uri||draft.delivery!==saved.delivery;
 useEffect(()=>{const synth=window.speechSynthesis;if(!synth)return;const refresh=()=>setVoices(synth.getVoices().filter(isStandardGoogleVoice));refresh();synth.addEventListener?.('voiceschanged',refresh);return()=>{synth.removeEventListener?.('voiceschanged',refresh);synth.cancel()}},[]);
 function change(patch){setDraft(old=>({...old,...patch}));setConfirmed(false);setError('');}
 function preview(){try{const u=googleUtterance('Clear communication begins with listening and intentional practice.',draft);window.speechSynthesis.cancel();u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))setError('Google voice playback failed. Check your connection.');};setError('');window.speechSynthesis.speak(u)}catch(e){setError(e.message)}}
 function save(){
  if(!dirty)return;
  if(!selectGoogleVoice(voices,draft.uri)){setError('Choose an available British or American Google voice before saving.');return;}
  try{
   window.localStorage.setItem(VOICE_KEY,draft.uri);
   window.localStorage.setItem(DELIVERY_KEY,draft.delivery);
   window.speechSynthesis?.cancel();
   setSaved({...draft});setConfirmed(true);setError('');
  }catch{setError('Voice preferences could not be saved on this browser.');}
 }
 return <section className="card bg-base-100 border border-base-300 p-4 sm:p-5 gap-4">
 <h2 className="font-semibold text-base">Voice preferences</h2>
 <p className="text-sm">Choose British or American English pronunciation for all learning sections. Preview your selection, then save to apply it across this browser.</p>
 <div className="grid gap-2"><span className="text-sm font-medium">Pronunciation accent and voice</span><SelectControl label="Google voice" value={draft.uri} options={[{value:'auto',label:'Automatic (American preferred, British if unavailable)'},{value:'auto-us',label:'American English (US)'},{value:'auto-gb',label:'British English (UK)'},...voices.map(v=>({value:v.voiceURI,label:v.name+' · '+v.lang})),...(!['auto','auto-us','auto-gb'].includes(draft.uri)&&!voices.some(v=>v.voiceURI===draft.uri)?[{value:draft.uri,label:'Previously selected voice (unavailable)'}]:[])]} onChange={v=>change({uri:v})}/></div>
 <div className="grid gap-2"><span className="text-sm font-medium">Speaking delivery</span><SelectControl label="Speaking speed" value={draft.delivery} options={DELIVERY_OPTIONS} onChange={v=>change({delivery:v})}/></div>
 <button type="button" className="btn btn-outline btn-sm self-start" onClick={preview}><Volume2 size={16}/> Preview voice</button>
 {!voices.length&&<p role="status" className="text-sm">No British or American Google English voices are exposed by this browser. Try Chrome with an internet connection; availability varies by device.</p>}
 <p className="text-xs text-base-content/70">Your chosen accent applies to reference audio throughout Studio. Dictionary spellings may reflect a different accent; a missing selected voice will not silently switch accents.</p>
 {error&&<p role="alert">{error}</p>}
 <div className="flex flex-wrap items-center justify-between gap-3 border-t border-base-300 pt-4">
 <span className="text-xs text-base-content/70" role="status">{dirty?'Unsaved voice preferences':confirmed?'Voice preferences saved. Applied to future playback.':'Your saved voice preferences are active.'}</span>
 <div className="flex flex-wrap gap-2"><button type="button" className="btn btn-outline btn-sm" disabled={!dirty} onClick={()=>{setDraft({...saved});setError('');setConfirmed(false);window.speechSynthesis?.cancel()}}>Discard changes</button><button type="button" className="btn btn-primary btn-sm" disabled={!dirty} onClick={save}><Check size={15}/> Save settings</button></div>
 </div></section>
}
