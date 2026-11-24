// Original teaching examples. IPA uses a broadly General American reference;
// learners do not need to replace their accent to become clearer.
export const PRONUNCIATION_SOURCES = [
  { label: 'Vinh Giang · Mouth movement practice', url: 'https://vinhgiang.com/blog/simple-tips-for-improving-your-accent' },
  { label: 'Vinh Giang · Vocal exercises', url: 'https://vinhgiang.com/blog/how-to-improve-your-voice-and-speak-clearly' },
  { label: 'British Council · Sounds Right', url: 'https://learnenglish.britishcouncil.org/apps/learnenglish-sounds-right' },
  { label: 'NIDCD · Voice care', url: 'https://www.nidcd.nih.gov/health/taking-care-of-your-voice' },
];

export const SOUND_GROUPS = ['All sounds', 'Consonants', 'Vowels'];
export const SOUND_LESSONS = [
  { id: 'th-voiceless', ipa: 'θ', group: 'Consonants', name: 'Airy TH', shape: 'dental', jaw: 'Slightly open', lips: 'Relaxed', tongue: 'Tip lightly between the teeth', air: 'Blow gently; no vocal-fold vibration.', words: ['think', 'three', 'thin'], pairs: [['thin','tin'],['three','tree']], sentence: 'Three thoughtful friends think before they speak.', mistake: 'Do not close the airflow as for T or substitute S.' },
  { id: 'th-voiced', ipa: 'ð', group: 'Consonants', name: 'Voiced TH', shape: 'dental', jaw: 'Slightly open', lips: 'Relaxed', tongue: 'Tip lightly between the teeth', air: 'Allow a gentle voiced buzz.', words: ['this','those','weather'], pairs: [['then','den'],['they','day']], sentence: 'Those are the things that they need.', mistake: 'Keep the airflow continuous rather than stopping at D.' },
  { id: 'v', ipa: 'v', group: 'Consonants', name: 'Voiced V', shape: 'labiodental', jaw: 'Small opening', lips: 'Lower lip touches upper teeth lightly', tongue: 'Relaxed', air: 'Use a voiced stream of air.', words: ['very','voice','visit'], pairs: [['vest','west'],['vine','wine']], sentence: 'Very vivid voices vary their volume.', mistake: 'Do not round both lips as for W.' },
  { id: 'w', ipa: 'w', group: 'Consonants', name: 'Rounded W', shape: 'round', jaw: 'Small opening', lips: 'Rounded, then open into the vowel', tongue: 'Back raised toward soft palate', air: 'Voiced glide.', words: ['we','west','water'], pairs: [['wet','vet'],['wine','vine']], sentence: 'We will work well when we warm up.', mistake: 'Keep teeth away from the lower lip.' },
  { id: 'f', ipa: 'f', group: 'Consonants', name: 'Airy F', shape: 'labiodental', jaw: 'Small opening', lips: 'Lower lip lightly against upper teeth', tongue: 'Relaxed', air: 'Continuous unvoiced airflow.', words: ['fine','food','life'], pairs: [['fan','van'],['fine','vine']], sentence: 'Five friends found fresh fruit.', mistake: 'Avoid pressing the teeth hard into the lip.' },
  { id: 'r', ipa: 'ɹ', group: 'Consonants', name: 'English R', shape: 'rhotic', jaw: 'Relaxed', lips: 'Slightly rounded', tongue: 'Bunched or tip raised without touching the palate', air: 'Voiced, with no tongue tap.', words: ['red','right','around'], pairs: [['right','light'],['road','load']], sentence: 'Read the red report at a relaxed rate.', mistake: 'American-style R does not require rolling the tongue.' },
  { id: 'l', ipa: 'l', group: 'Consonants', name: 'Clear L', shape: 'alveolar', jaw: 'Slightly open', lips: 'Neutral', tongue: 'Tip touches ridge behind upper teeth', air: 'Voice flows around the sides.', words: ['light','learn','long'], pairs: [['light','right'],['lake','rake']], sentence: 'Learn to listen before leading.', mistake: 'This is an initial L guide; final L may use a different tongue shape.' },
  { id: 'sh', ipa: 'ʃ', group: 'Consonants', name: 'SH', shape: 'postalveolar', jaw: 'Small opening', lips: 'Slightly rounded', tongue: 'Blade near the roof behind the tooth ridge', air: 'Continuous unvoiced air.', words: ['she','ship','wish'], pairs: [['ship','sip'],['she','see']], sentence: 'She should share her short story.', mistake: 'Move the tongue a little farther back than S.' },
  { id: 's', ipa: 's', group: 'Consonants', name: 'S', shape: 'alveolar-air', jaw: 'Teeth close, not clenched', lips: 'Neutral to slightly spread', tongue: 'Blade near the tooth ridge without closure', air: 'Narrow unvoiced airflow.', words: ['see','sun','pass'], pairs: [['sip','ship'],['seal','zeal']], sentence: 'Six speakers said the same sentence.', mistake: 'Avoid closing the tongue against the ridge.' },
  { id: 'ch', ipa: 'tʃ', group: 'Consonants', name: 'CH', shape: 'postalveolar', jaw: 'Small opening', lips: 'Slightly rounded', tongue: 'Brief closure behind tooth ridge, then release', air: 'Short unvoiced stop followed by friction.', words: ['chair','choose','watch'], pairs: [['chair','share'],['chew','shoe']], sentence: 'Choose a chair and check your notes.', mistake: 'Start with a brief closure; do not hold SH alone.' },
  { id: 'ee', ipa: 'i', group: 'Vowels', name: 'EE', shape: 'spread', jaw: 'Nearly closed', lips: 'Gently spread', tongue: 'High and forward', air: 'Voiced steady vowel.', words: ['see','seat','leave'], pairs: [['seat','sit'],['leave','live']], sentence: 'Please keep these three seats free.', mistake: 'Avoid turning it into the more relaxed vowel in sit.' },
  { id: 'ih', ipa: 'ɪ', group: 'Vowels', name: 'Short IH', shape: 'relaxed', jaw: 'Slightly more open than EE', lips: 'Relaxed', tongue: 'High-front but lower than EE', air: 'Voiced relaxed vowel.', words: ['sit','ship','live'], pairs: [['sit','seat'],['ship','sheep']], sentence: 'Sit with six friends and listen.', mistake: 'Do not rely on duration alone; the vowel quality changes.' },
  { id: 'ae', ipa: 'æ', group: 'Vowels', name: 'Open A', shape: 'open', jaw: 'Open comfortably', lips: 'Neutral or slightly spread', tongue: 'Low and forward', air: 'Voiced vowel.', words: ['cat','bad','man'], pairs: [['bat','bet'],['man','men']], sentence: 'That man had a black bag.', mistake: 'Do not force the jaw beyond a comfortable opening.' },
  { id: 'eh', ipa: 'ɛ', group: 'Vowels', name: 'EH', shape: 'mid', jaw: 'Moderately open', lips: 'Neutral to slightly spread', tongue: 'Mid-front', air: 'Voiced vowel.', words: ['bed','men','head'], pairs: [['bet','bat'],['men','man']], sentence: 'Ten friends met near the desk.', mistake: 'Keep the jaw less open than the vowel in cat.' },
  { id: 'oo', ipa: 'u', group: 'Vowels', name: 'OO', shape: 'round', jaw: 'Small opening', lips: 'Rounded', tongue: 'High, toward the back or center', air: 'Voiced vowel.', words: ['food','moon','blue'], pairs: [['fool','full'],['pool','pull']], sentence: 'Two blue balloons flew to the moon.', mistake: 'Keep the vowel distinct from the relaxed sound in good.' },
  { id: 'uh', ipa: 'ʊ', group: 'Vowels', name: 'Relaxed OO', shape: 'relaxed-round', jaw: 'Slightly open', lips: 'Loosely rounded', tongue: 'High-back, less tense than OO', air: 'Voiced vowel.', words: ['good','book','look'], pairs: [['full','fool'],['pull','pool']], sentence: 'Look at the good book on the shelf.', mistake: 'Do not stretch the sound into the vowel in food.' },
];

export const MOUTH_SHAPES = {
  dental: { width: 54, height: 19, tongue: 'dental' },
  labiodental: { width: 56, height: 11, tongue: 'neutral', lipContact: true },
  round: { width: 23, height: 29, tongue: 'back' },
  rhotic: { width: 34, height: 17, tongue: 'rhotic' },
  alveolar: { width: 48, height: 20, tongue: 'alveolar' },
  'alveolar-air': { width: 48, height: 10, tongue: 'alveolar-air' },
  postalveolar: { width: 32, height: 17, tongue: 'postalveolar' },
  spread: { width: 63, height: 11, tongue: 'front-high' },
  relaxed: { width: 46, height: 18, tongue: 'front-mid' },
  open: { width: 49, height: 42, tongue: 'front-low' },
  mid: { width: 45, height: 28, tongue: 'front-mid' },
  'relaxed-round': { width: 30, height: 21, tongue: 'back' },
};
export const TONGUE_PATHS = {
  neutral: 'M43 97 Q65 79 92 94 L112 112',
  dental: 'M43 98 Q66 78 98 83 L122 81',
  rhotic: 'M43 98 Q64 65 87 76 L103 67',
  alveolar: 'M43 98 Q69 93 91 60 L105 54',
  'alveolar-air': 'M43 98 Q69 90 91 65 L103 61',
  postalveolar: 'M43 98 Q65 87 84 59 L94 58',
  'front-high': 'M43 98 Q67 62 91 59 L108 82',
  'front-mid': 'M43 98 Q70 74 92 73 L108 92',
  'front-low': 'M43 98 Q70 95 92 96 L108 102',
  back: 'M43 98 Q47 56 69 67 Q87 82 108 98',
};
export const PRACTICE_STAGES = [
  { id: 'observe', title: 'Observe', seconds: 30, instruction: 'Study the lips, tongue, jaw and airflow. Listen to the example words.' },
  { id: 'exaggerate', title: 'Over-articulate', seconds: 90, instruction: 'Say each word slowly with deliberately clear, comfortable mouth movements.' },
  { id: 'contrast', title: 'Sound contrast', seconds: 60, instruction: 'Alternate the word pairs and listen for the difference in sound.' },
  { id: 'project', title: 'Project', seconds: 60, instruction: 'Repeat the sentence with comfortable, slightly stronger volume. Keep your throat relaxed.' },
  { id: 'natural', title: 'Transfer', seconds: 60, instruction: 'Speak the sentence naturally, then use the sound in your own sentence.' },
];
export const PROJECTION_DRILLS = [
  { id: 'hum', title: 'Gentle hum', instruction: 'Hum at a comfortable pitch for a few seconds, then rest. Keep the jaw loose.' },
  { id: 'resonance', title: 'Easy open vowel', instruction: 'Relax the jaw as in a small yawn, then say a gentle ah. No forced stretch.' },
  { id: 'trill', title: 'Lip trill', instruction: 'Let relaxed lips vibrate with easy airflow for a few seconds. Stop before running out of breath.' },
  { id: 'pitch', title: 'Gentle pitch variation', instruction: 'Say the same phrase with a slightly rising and falling melody within your comfortable speaking range. Pitch is different from loudness; neither needs to be forced.' },
  { id: 'ladder', title: 'Projection ladder', instruction: 'Say the sentence conversationally, then a little more clearly and loudly, as if addressing someone across a room. Return to normal volume.' },
];
export const PRONUNCIATION_PASSAGES = [
  { id: 'clarity', title: 'Clear introductions', text: 'Today I want to share a simple idea. Clear speech begins with listening, thoughtful pauses and a willingness to practice. We can speak with energy without losing our natural voice.' },
  { id: 'story', title: 'Everyday storytelling', text: 'On Thursday, three friends visited a little bookshop. They found a bright red book and decided to read it together. Each person shared a different thought about the story.' },
  { id: 'presentation', title: 'Confident delivery', text: 'The first step is to identify the problem. Next, we review the facts and consider the alternatives. Finally, we choose a practical solution and explain why it matters.' },
];
