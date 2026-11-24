import { useEffect, useState } from 'react';
import { DELIVERY } from '../../config/speechDelivery.js';
import { readPreference } from '../../lib/browserStorage.js';
import { isGoogleEnglishVoice, recommendedGoogleVoice } from '../../lib/googleVoices.js';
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
        .filter(isGoogleEnglishVoice)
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
    if (!voices.length) {
      setPronunciationError(
        'No Google English voice is available. Try Chrome with Google speech voices enabled.',
      );
      return;
    }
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
    if (!selected) {
      setPronunciationError('No Google English voice is available in this browser.');
      return;
    }
    utterance.voice = selected;
    utterance.lang = selected.lang;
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

  return { voices, voiceUri, setVoiceUri, delivery, setDelivery, pronunciationError, speak };
}
