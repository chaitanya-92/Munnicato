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
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const voice =
      voices.find((item) => item.lang === 'en-US' && item.localService) ||
      voices.find((item) => item.lang === 'en-US');
    if (voice) utterance.voice = voice;
    utterance.lang = 'en-US';
    utterance.rate = rate;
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
