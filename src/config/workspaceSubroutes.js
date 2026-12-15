// Shared route manifest, safe to import in the browser and the OAuth server.
export const WORKSPACE_SUBROUTES=[
{"id":"live-daily","parent":"live-coach","label":"Daily live practice","keywords":"daily learning vocabulary questions revision","selection":{"mode":"daily"}},{"id":"live-stage","parent":"live-coach","label":"Public speaking & stage","keywords":"stage presentation audience hosting applause","selection":{"mode":"stage-opening"}},{"id":"live-responses","parent":"live-coach","label":"Everyday responses & reactions","keywords":"gratitude thanks empathy natural replies","selection":{"mode":"response-appreciation"}},{"id":"live-corporate","parent":"live-coach","label":"Corporate & career","keywords":"interviews business meetings","selection":{"mode":"interview"}},{"id":"live-social","parent":"live-coach","label":"Social & relationships","keywords":"dating friendship small talk","selection":{"mode":"dating"}},{"id":"live-telephone","parent":"live-coach","label":"Telephone practice","keywords":"phone calls appointments","selection":{"mode":"phone-recruiter"}},{"id":"live-networking","parent":"live-coach","label":"Networking & events","keywords":"conference introductions contacts","selection":{"mode":"network-intro"}},{"id":"live-real-life","parent":"live-coach","label":"Real-life confidence","keywords":"travel shopping assertiveness","selection":{"mode":"travel"}},{"id":"live-communication","parent":"live-coach","label":"Communication skills library","keywords":"conversation starters followups thinking emotional expression humor","selection":{"mode":"skill-openers"}},

{"id":"cet-arcade","parent":"playground","label":"CET English Arcade","keywords":"exam verbal practice mixed challenge MBA MCA","selection":{"category":"cet-all","cetTopic":"all"}},
{"id":"cet-grammar","parent":"playground","label":"Grammar & Tenses","keywords":"tenses error spotting grammar rules","selection":{"category":"cet-grammar","cetTopic":"grammar"}},
{"id":"cet-sentence-correction","parent":"playground","label":"Sentence Correction","keywords":"sentence improvement grammatical errors","selection":{"category":"cet-sentence-correction","cetTopic":"sentence-correction"}},
{"id":"cet-vocabulary","parent":"playground","label":"Vocabulary & Word Games","keywords":"synonyms antonyms idioms spelling word usage","selection":{"category":"cet-vocabulary","cetTopic":"vocabulary"}},
{"id":"cet-para-jumbles","parent":"playground","label":"Para Jumbles","keywords":"sentence rearrangement jumbled sentences","selection":{"category":"cet-para-jumbles","cetTopic":"para-jumbles"}},
{"id":"cet-fill-in-the-blanks","parent":"playground","label":"Fill in the Blanks","keywords":"contextual vocabulary and grammar fillers","selection":{"category":"cet-fill-in-the-blanks","cetTopic":"fill-in-the-blanks"}},
{"id":"rc-master","parent":"playground","label":"RC Master","keywords":"reading comprehension passage evidence inference","selection":{"category":"rc-master","cetTopic":null}},
 ...[['conversation','Conversation games','random conversation role reversal questions'],['speaking','Speaking games','topic roulette forbidden words story rapid fire'],['words','Word games','wordle crossword connections vocabulary'],['reasoning','Grammar & reasoning games','para jumble sentence surgeon reading sprint CAT VARC'],['listening','Listening games','shadowing recall minimal pairs'],['social','Social skills games','debate negotiation interview assertiveness']].map(([id,label,keywords])=>({id:'playground-'+id,parent:'playground',label,keywords,selection:{category:id}})),
  {
    "id": "vocabulary-library",
    "parent": "vocabulary",
    "label": "Full word library",
    "selection": {
      "tab": "library"
    },
    "keywords": "dictionary words meanings pronunciation"
  },
  {
    "id": "word-combinations",
    "parent": "vocabulary",
    "label": "Word Combinations",
    "selection": {
      "tab": "combinations"
    },
    "keywords": "collocations natural word partnerships"
  },
  {
    "id": "conversation-toolkit",
    "parent": "vocabulary",
    "label": "Conversation Toolkit",
    "selection": {
      "tab": "toolkit",
      "mode": "today"
    },
    "keywords": "phrases daily sentence starters reactions"
  },
  {
    "id": "conversation-library",
    "parent": "vocabulary",
    "label": "All expressions",
    "selection": {
      "tab": "toolkit",
      "mode": "library",
      "section": "all"
    },
    "keywords": "phrase library"
  },
  {
    "id": "conversation-starters",
    "parent": "vocabulary",
    "label": "Sentence Starters",
    "selection": {
      "tab": "toolkit",
      "mode": "library",
      "section": "Sentence starters"
    },
    "keywords": "I think that opening answers"
  },
  {
    "id": "conversation-connectors",
    "parent": "vocabulary",
    "label": "Connecting Phrases",
    "selection": {
      "tab": "toolkit",
      "mode": "library",
      "section": "Connecting phrases"
    },
    "keywords": "transitions discourse markers linking"
  },
  {
    "id": "conversation-responses",
    "parent": "vocabulary",
    "label": "Quick Responses & Reactions",
    "selection": {
      "tab": "toolkit",
      "mode": "library",
      "section": "Quick responses"
    },
    "keywords": "exactly great agree acknowledgment backchannel"
  },
  {
    "id": "conversation-natural",
    "parent": "vocabulary",
    "label": "Natural Expressions",
    "selection": {
      "tab": "toolkit",
      "mode": "library",
      "section": "Natural expressions"
    },
    "keywords": "it goes like it turns out that"
  },
  {
    "id": "conversation-thinking",
    "parent": "vocabulary",
    "label": "Thinking Time",
    "selection": {
      "tab": "toolkit",
      "mode": "library",
      "section": "Thinking time"
    },
    "keywords": "hesitation pause fillers"
  },
  {
    "id": "conversation-professional",
    "parent": "vocabulary",
    "label": "Professional Phrases",
    "selection": {
      "tab": "toolkit",
      "mode": "library",
      "section": "Professional phrases"
    },
    "keywords": "meetings interview business"
  },
  {
    "id": "conversation-storytelling",
    "parent": "vocabulary",
    "label": "Storytelling Phrases",
    "selection": {
      "tab": "toolkit",
      "mode": "library",
      "section": "Storytelling phrases"
    },
    "keywords": "narration stories"
  },
  {
    "id": "conversation-idioms",
    "parent": "vocabulary",
    "label": "Idioms",
    "selection": {
      "tab": "toolkit",
      "mode": "library",
      "section": "Idioms"
    },
    "keywords": "figurative expressions"
  },
  {
    "id": "conversation-phrasal-verbs",
    "parent": "vocabulary",
    "label": "Phrasal Verbs",
    "selection": {
      "tab": "toolkit",
      "mode": "library",
      "section": "Phrasal verbs"
    },
    "keywords": "multiword verbs figure out"
  },
  {
    "id": "conversation-quiz",
    "parent": "vocabulary",
    "label": "Response Practice",
    "selection": {
      "tab": "toolkit",
      "mode": "quiz"
    },
    "keywords": "interactive conversation quiz"
  },
  {
    "id": "conversation-alternatives",
    "parent": "vocabulary",
    "label": "Phrase Alternatives",
    "selection": {
      "tab": "toolkit",
      "mode": "alternatives"
    },
    "keywords": "repetitive expressions replacement"
  },
  {
    "id": "grammar-mistakes",
    "parent": "grammar",
    "label": "Common Mistakes",
    "selection": {
      "tab": "library"
    },
    "keywords": "grammar corrections rules"
  },
  {
    "id": "pronunciation-gym",
    "parent": "pronunciation",
    "label": "Mouth Gym",
    "selection": {
      "workspace": "sounds",
      "tab": "practice"
    },
    "keywords": "articulation exercises mouth movement"
  },
  {
    "id": "pronunciation-mirror",
    "parent": "pronunciation",
    "label": "Practice Mirror & Mic",
    "selection": {
      "workspace": "sounds",
      "tab": "mirror"
    },
    "keywords": "camera mouth microphone"
  },
  {
    "id": "speech-training",
    "parent": "pronunciation",
    "label": "Speech Training Lab",
    "selection": {
      "workspace": "training",
      "module": "warmup"
    },
    "keywords": "daily routine warm-up voice"
  },
  {
    "id": "speech-pairs",
    "parent": "pronunciation",
    "label": "Minimal Pairs",
    "selection": {
      "workspace": "training",
      "module": "pairs"
    },
    "keywords": "sound contrast listening"
  },
  {
    "id": "speech-twisters",
    "parent": "pronunciation",
    "label": "Tongue Twisters",
    "selection": {
      "workspace": "training",
      "module": "twisters"
    },
    "keywords": "articulation clarity"
  },
  {
    "id": "speech-shadowing",
    "parent": "pronunciation",
    "label": "Shadowing",
    "selection": {
      "workspace": "training",
      "module": "shadow"
    },
    "keywords": "listen imitate repeat"
  },
  {
    "id": "speech-rhythm",
    "parent": "pronunciation",
    "label": "Stress & Rhythm",
    "selection": {
      "workspace": "training",
      "module": "rhythm"
    },
    "keywords": "intonation connected speech word stress"
  },
  {
    "id": "speech-free",
    "parent": "pronunciation",
    "label": "Free Speaking",
    "selection": {
      "workspace": "training",
      "module": "free"
    },
    "keywords": "natural speech transfer"
  },
  {
    "id": "speech-monitor",
    "parent": "pronunciation",
    "label": "Voice Lab",
    "selection": {
      "workspace": "training",
      "module": "monitor"
    },
    "keywords": "waveform pitch volume microphone"
  }
];
const routes=new Map(WORKSPACE_SUBROUTES.map(item=>[item.id,item]));
export const subrouteFor=id=>routes.get(id);
export const parentView=id=>id==='topics'?'studio':routes.get(id)?.parent||id;
export const selectionFor=id=>routes.get(id)?.selection||{};
export const vocabularyRoute=tab=>({today:'vocabulary',library:'vocabulary-library',combinations:'word-combinations',toolkit:'conversation-toolkit'})[tab]||'vocabulary';
export function toolkitRoute(mode,section='all'){if(mode==='today')return 'conversation-toolkit';if(mode==='quiz')return 'conversation-quiz';if(mode==='alternatives')return 'conversation-alternatives';return WORKSPACE_SUBROUTES.find(x=>x.selection.tab==='toolkit'&&x.selection.mode==='library'&&x.selection.section===section)?.id||'conversation-library';}
export const grammarRoute=tab=>tab==='library'?'grammar-mistakes':'grammar';
export function pronunciationRoute(workspace,tab='learn',module='warmup'){if(workspace==='training')return WORKSPACE_SUBROUTES.find(x=>x.parent==='pronunciation'&&x.selection.module===module)?.id||'speech-training';return tab==='practice'?'pronunciation-gym':tab==='mirror'?'pronunciation-mirror':'pronunciation';}
