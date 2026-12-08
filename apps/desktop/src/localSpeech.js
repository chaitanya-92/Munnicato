import {useState,useEffect} from 'react';
// Only installed local voices are eligible; no online TTS fallback.
export default function useVocabularySpeech(){
 const [voices,setVoices]=useState([]),[pronunciationError,setPronunciationError]=useState('');
 useEffect(()=>{
   const speech=window.speechSynthesis;if(!speech)return;
   const refresh=()=>setVoices(speech.getVoices().filter(v=>v.localService&&v.lang.startsWith('en')));
   refresh();speech.addEventListener('voiceschanged',refresh);return()=>{speech.removeEventListener('voiceschanged',refresh);speech.cancel();};
 },[]);
 const speak=text=>{
   const voice=voices.find(v=>v.lang==='en-GB')||voices[0];
   if(!voice){setPronunciationError('Install an English system voice before using offline pronunciation.');return;}
   const utterance=new SpeechSynthesisUtterance(text);utterance.voice=voice;utterance.lang=voice.lang;
   utterance.onerror=()=>setPronunciationError('Local speech playback is unavailable.');
   window.speechSynthesis.cancel();window.speechSynthesis.speak(utterance);
 };
 return {voices,supported:voices.length>0,speak,pronunciationError,stop:()=>window.speechSynthesis?.cancel()};
}
