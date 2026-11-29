import {readPreference} from './browserStorage.js';
import {DELIVERY} from '../config/speechDelivery.js';
/** Browser speechSynthesis may return novelty voices: Munnicato only exposes Google English voices. */
export function isGoogleEnglishVoice(voice) {
  return Boolean(
    voice && /^en(?:[-_]|$)/i.test(voice.lang || '') && /\bgoogle\b/i.test(voice.name || ''),
  );
}
export function recommendedGoogleVoice(voices) {
  return (
    voices.filter(isGoogleEnglishVoice).find((voice) => /^Google US English$/i.test(voice.name)) ||
    voices.filter(isGoogleEnglishVoice).find((voice) => voice.lang.toLowerCase() === 'en-us') ||
    voices.filter(isGoogleEnglishVoice)[0] ||
    null
  );
}

export const GOOGLE_VOICE_ERROR='Google English voice unavailable. Open Settings → Voice to check availability. No other voice will be used.';
export function googleUtterance(text, preferences = {}){
 const voices=window.speechSynthesis.getVoices().filter(isGoogleEnglishVoice);
 const uri=preferences.uri ?? readPreference('munnicato-pronunciation-voice','auto');
 const voice=voices.find(v=>v.voiceURI===uri)||recommendedGoogleVoice(voices);
 if(!voice)throw new Error(GOOGLE_VOICE_ERROR);
 const utterance=new window.SpeechSynthesisUtterance(text);
 const profile=DELIVERY[preferences.delivery ?? readPreference('munnicato-pronunciation-delivery','natural')]||DELIVERY.natural;
 Object.assign(utterance,{voice,lang:voice.lang,rate:profile.rate,pitch:profile.pitch,volume:1});
 return utterance;
}
