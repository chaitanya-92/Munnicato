import { useEffect, useState } from 'react';
import { DELIVERY } from '../../config/speechDelivery.js';
import { readPreference } from '../../lib/browserStorage.js';
import { recommendedGoogleVoice } from '../../lib/googleVoices.js';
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
      const english = synth
        .getVoices()
        .filter(voice=>/^en(?:[-_]|$)/i.test(voice.lang||''))
        .sort((a, b) => a.name.localeCompare(b.name));
      setVoices(english);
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
    const utterance = new window.SpeechSynthesisUtterance(text);
    const selected =
      voices.find((voice) => voice.voiceURI === voiceUri) || recommendedGoogleVoice(voices);
    const fallback = selected || voices[0];
    if(fallback)utterance.voice=fallback;
    utterance.lang=fallback?.lang || 'en-US';
    const profile = DELIVERY[delivery] || DELIVERY.natural;
    utterance.rate = profile.rate;
    utterance.pitch = profile.pitch;
    utterance.volume = 1;
    utterance.onerror = (event) => {
      if (event.error !== 'canceled' && event.error !== 'interrupted') {
        setPronunciationError('Unable to play this voice. Try another installed voice.');
      }
    };
    synth.speak(utterance);
  };

  return { voices, voiceUri, setVoiceUri, delivery, setDelivery, pronunciationError, speak, supported:typeof window!=='undefined'&&'speechSynthesis' in window&&'SpeechSynthesisUtterance' in window };
}
