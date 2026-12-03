import { useEffect, useState } from 'react';
import { DELIVERY } from '../../config/speechDelivery.js';
import { readPreference } from '../../lib/browserStorage.js';
import { googleUtterance, isStandardGoogleVoice } from '../../lib/googleVoices.js';
export default function useVocabularySpeech() {
  const [voices, setVoices] = useState([]);
  const [voiceUri, setVoiceUri] = useState(() =>
    readPreference('munnicato-pronunciation-voice', 'auto'),
  );
  const [delivery, setDelivery] = useState(() =>
    readPreference('munnicato-pronunciation-delivery', 'natural'),
  );
  const [pronunciationError, setPronunciationError] = useState('');
  useEffect(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return undefined;
    const synth = window.speechSynthesis;
    const refresh = () => {
      try {
        const english = (synth.getVoices() || []).filter(isStandardGoogleVoice).sort((a,b)=>a.name.localeCompare(b.name));
        setVoices(english);
      } catch {
        setVoices([]);
        setPronunciationError('Voice list unavailable. You can still learn words and meanings.');
      }
    };
    refresh();
    synth.addEventListener?.('voiceschanged', refresh);
    return () => {
      synth.removeEventListener?.('voiceschanged', refresh);
      synth.cancel();
    };
  }, []);

  const speak = (text) => {
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
      setPronunciationError('Speech playback is not supported by this browser.');
      return;
    }
    setPronunciationError('');
    const synth = window.speechSynthesis;
    synth.cancel();
    let utterance;
    try { utterance=googleUtterance(text); } catch(error) { setPronunciationError(error.message); return; }
    utterance.onerror = (event) => {
      if (event.error !== 'canceled' && event.error !== 'interrupted') {
        setPronunciationError('Google voice playback failed. Check your connection and Settings → Voice.');
      }
    };
    synth.speak(utterance);
  };

  return { voices, voiceUri, setVoiceUri, delivery, setDelivery, pronunciationError, speak, supported:typeof window!=='undefined'&&'speechSynthesis' in window&&'SpeechSynthesisUtterance' in window };
}
