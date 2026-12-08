// Keep all shared speech utilities local-only in the desktop build.
export const isGoogleEnglishVoice=v=>Boolean(v?.localService&&/^en(?:[-_]|$)/i.test(v.lang||''));
export const voiceLocale=v=>(v?.lang||'').replace('_','-').toLowerCase();
export const isStandardGoogleVoice=isGoogleEnglishVoice;
export const recommendedGoogleVoice=voices=>voices.filter(isGoogleEnglishVoice).find(v=>voiceLocale(v)==='en-us')||voices.find(isGoogleEnglishVoice)||null;
export function selectGoogleVoice(voices,uri='auto'){
 const list=voices.filter(isGoogleEnglishVoice);
 if(uri==='auto-us'||uri==='auto-gb')return list.find(v=>voiceLocale(v)===('en-'+uri.slice(5)))||null;
 return uri==='auto'?recommendedGoogleVoice(list):list.find(v=>v.voiceURI===uri)||null;
}
export const GOOGLE_VOICE_ERROR='Install a local English system voice in macOS System Settings or Windows Settings → Time & language → Speech for offline audio.';
export function googleUtterance(text,preferences={}){
 const voices=window.speechSynthesis.getVoices(),voice=selectGoogleVoice(voices,preferences.uri||'auto');
 if(!voice)throw Error(GOOGLE_VOICE_ERROR);
 const utterance=new SpeechSynthesisUtterance(text);utterance.voice=voice;utterance.lang=voice.lang;return utterance;
}
