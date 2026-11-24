import { useEffect, useState } from 'react';

export default function useSampleVoice() {
  const [rate, setRate] = useState(0.8);
  const [error, setError] = useState('');
  const [playing, setPlaying] = useState(false);
  const supported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    'SpeechSynthesisUtterance' in window;
  const stop = () => {
    if (supported) window.speechSynthesis.cancel();
    setPlaying(false);
  };
  useEffect(
    () => () => {
      if (supported) window.speechSynthesis.cancel();
    },
    [supported],
  );
  function speak(text) {
    if (!supported) {
      setError('Spoken examples are not supported by this browser.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const voice =
      voices.find((item) => item.lang === 'en-US' && item.localService) ||
      voices.find((item) => item.lang === 'en-US');
    if (voice) utterance.voice = voice;
    utterance.lang = 'en-US';
    utterance.rate = rate;
    utterance.onstart = () => setPlaying(true);
    utterance.onend = () => setPlaying(false);
    utterance.onerror = (event) => {
      setPlaying(false);
      if (!['canceled', 'interrupted'].includes(event.error))
        setError('Spoken example unavailable.');
    };
    setError('');
    window.speechSynthesis.speak(utterance);
  }
  return { rate, setRate, speak, stop, error, playing, supported };
}
