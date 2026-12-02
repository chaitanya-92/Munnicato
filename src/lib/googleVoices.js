import {readPreference} from './browserStorage.js';
import {DELIVERY} from '../config/speechDelivery.js';
/** Browser speechSynthesis may return novelty voices: Munnicato only exposes Google English voices. */
export function isGoogleEnglishVoice(voice) {
  return Boolean(
    voice && /^en(?:[-_]|$)/i.test(voice.lang || '') && /\bgoogle\b/i.test(voice.name || ''),
  );
}
export const voiceLocale=voice=>(voice?.lang||'').replace('_','-').toLowerCase();
export function isStandardGoogleVoice(voice){return isGoogleEnglishVoice(voice)&&['en-us','en-gb'].includes(voiceLocale(voice));}
export function recommendedGoogleVoice(voices) {
  return (
    voices.filter(isStandardGoogleVoice).find((voice) => /^Google US English$/i.test(voice.name)) ||
    voices.filter(isStandardGoogleVoice).find((voice) => voiceLocale(voice) === 'en-us') ||
    voices.filter(isStandardGoogleVoice)[0] ||
    null
  );
}

export function selectGoogleVoice(voices,uri='auto'){
 const allowed=voices.filter(isStandardGoogleVoice);
 if(uri==='auto-us'||uri==='auto-gb'){
  const locale=uri==='auto-us'?'en-us':'en-gb';
  return recommendedGoogleVoice(allowed.filter(v=>voiceLocale(v)===locale));
 }
 if(uri==='auto')return recommendedGoogleVoice(allowed);
 return allowed.find(v=>v.voiceURI===uri)||null;
}
export const GOOGLE_VOICE_ERROR='Your selected British or American Google English voice is unavailable. Open Settings → Voice to choose an available voice. No different accent will be substituted.';
export function googleUtterance(text, preferences = {}){
 const voices=window.speechSynthesis.getVoices().filter(isGoogleEnglishVoice);
 const uri=preferences.uri ?? readPreference('munnicato-pronunciation-voice','auto');
 const voice=selectGoogleVoice(voices,uri);
 if(!voice)throw new Error(GOOGLE_VOICE_ERROR);
 const utterance=new window.SpeechSynthesisUtterance(text);
 const profile=DELIVERY[preferences.delivery ?? readPreference('munnicato-pronunciation-delivery','natural')]||DELIVERY.natural;
 Object.assign(utterance,{voice,lang:voice.lang,rate:profile.rate,pitch:profile.pitch,volume:1});
 return utterance;
}
