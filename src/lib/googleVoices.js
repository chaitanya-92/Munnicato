/** Browser speechSynthesis may return novelty voices: Munnicato only exposes Google English voices. */
export function isGoogleEnglishVoice(voice) {
  return Boolean(
    voice &&
    /^en(?:[-_]|$)/i.test(voice.lang || '') &&
    /\bgoogle\b/i.test(voice.name || ''),
  );
}
export function recommendedGoogleVoice(voices) {
  return (
    voices.find((voice) => /^Google US English$/i.test(voice.name)) ||
    voices.find((voice) => voice.lang.toLowerCase() === 'en-us') ||
    voices[0] ||
    null
  );
}
