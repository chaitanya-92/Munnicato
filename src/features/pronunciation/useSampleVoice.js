import {googleUtterance} from '../../lib/googleVoices.js';
import { useEffect, useRef, useState } from 'react';

export default function useSampleVoice() {
  const [rate, setRate] = useState(0.8);
  const [error, setError] = useState('');
  const [playing, setPlaying] = useState(false);
  const generation=useRef(0);
  const supported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    'SpeechSynthesisUtterance' in window;
  const stop = () => {
    generation.current++;
    if (supported) window.speechSynthesis.cancel();
    setPlaying(false);
  };
  useEffect(
    () => () => {
      generation.current++;
      if (supported) window.speechSynthesis.cancel();
    },
    [supported],
  );
  function speak(text,{repeat=1}={}) {
    if (!supported) {
      setError('Spoken examples are not supported by this browser.');
      return;
    }
    const id=++generation.current;
    window.speechSynthesis.cancel();
    let remaining=Math.max(1,Math.min(3,Number(repeat)||1));
    function play(){
    if(id!==generation.current)return;
    let utterance;
    try { utterance=googleUtterance(text);utterance.rate=rate; } catch(error) {setError(error.message);setPlaying(false);return;}
    utterance.onstart = () => {if(id===generation.current)setPlaying(true);};
    utterance.onend = () => {if(id!==generation.current)return;if(--remaining>0)play();else setPlaying(false);};
    utterance.onerror = (event) => {
      if(id!==generation.current)return;
      setPlaying(false);
      if (!['canceled', 'interrupted'].includes(event.error))
        setError('Spoken example unavailable.');
    };
    setError('');
    window.speechSynthesis.speak(utterance);
    }
    play();
  }
  return { rate, setRate, speak, stop, error, playing, supported };
}
