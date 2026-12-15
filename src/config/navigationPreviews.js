import {WORKSPACE_SUBROUTES} from './workspaceSubroutes.js';

// Illustrative content only; no account data or live media.
export const NAVIGATION_PREVIEWS={
  'live-coach': {kind:'chat',kicker:'Live AI practice',headline:'Talk with your virtual coach',detail:'Voice or text conversation',example:'Receive personalized corrections',description:'Practise everyday communication, interviews and presentations.'},
"cet-arcade":{"kind":"grammar","kicker":"CET preparation","headline":"CET English Arcade","detail":"CET-standard and hard questions","example":"Challenge, review and revise","description":"Exam verbal practice mixed challenge MBA MCA."},
"cet-grammar":{"kind":"grammar","kicker":"CET preparation","headline":"Grammar & Tenses","detail":"CET-standard and hard questions","example":"Challenge, review and revise","description":"Tenses error spotting grammar rules."},
"cet-sentence-correction":{"kind":"grammar","kicker":"CET preparation","headline":"Sentence Correction","detail":"CET-standard and hard questions","example":"Challenge, review and revise","description":"Sentence improvement grammatical errors."},
"cet-vocabulary":{"kind":"grammar","kicker":"CET preparation","headline":"Vocabulary & Word Games","detail":"CET-standard and hard questions","example":"Challenge, review and revise","description":"Synonyms antonyms idioms spelling word usage."},
"cet-para-jumbles":{"kind":"grammar","kicker":"CET preparation","headline":"Para Jumbles","detail":"CET-standard and hard questions","example":"Challenge, review and revise","description":"Sentence rearrangement jumbled sentences."},
"cet-fill-in-the-blanks":{"kind":"grammar","kicker":"CET preparation","headline":"Fill in the Blanks","detail":"CET-standard and hard questions","example":"Challenge, review and revise","description":"Contextual vocabulary and grammar fillers."},
"rc-master":{"kind":"text","kicker":"CET preparation","headline":"RC Master","detail":"Locate evidence and infer meaning","example":"Timed passage practice","description":"Reading comprehension passage evidence inference."},
  "daily-plan": {
    "kind": "plan",
    "kicker": "Daily goals",
    "headline": "Record · Learn · Practice",
    "detail": "Video sessions",
    "example": "Vocabulary & phrases",
    "description": "Track and customize your daily practice."
  },
  "studio": {
    "kind": "video",
    "kicker": "Speaking session",
    "headline": "05:00",
    "detail": "Enable camera",
    "example": "Record, review & save",
    "description": "Record video and review your delivery."
  },
  "voice": {
    "kind": "wave",
    "kicker": "Audio practice",
    "headline": "00:00",
    "detail": "Voice recording",
    "example": "Listen back",
    "description": "Practice speaking without a camera."
  },
  "references": {
    "kind": "text",
    "kicker": "Learning references",
    "headline": "Sources and licenses",
    "detail": "Research and credits",
    "example": "Explore the methodology",
    "description": "Find learning sources and attribution in one place."
  },
  "coach": {
    "kind": "text",
    "kicker": "Speaking exercise",
    "headline": "Explain an idea simply",
    "detail": "Practice",
    "example": "Reflect on your delivery",
    "description": "Explore exercises for clearer communication."
  },
  "vocabulary": {
    "kind": "word",
    "kicker": "Word of the day",
    "headline": "articulate",
    "detail": "Express an idea clearly",
    "example": "She articulated her thoughts well.",
    "description": "Learn meanings, pronunciation and usage."
  },
  "vocabulary-library": {
    "kind": "word",
    "kicker": "Dictionary example",
    "headline": "resilient",
    "detail": "Able to recover after difficulties",
    "example": "Stay resilient when plans change.",
    "description": "Browse useful vocabulary lessons."
  },
  "word-combinations": {
    "kind": "word",
    "kicker": "Natural collocation",
    "headline": "raise a concern",
    "detail": "Bring a problem to someone's attention",
    "example": "I'd like to raise a concern.",
    "description": "Learn words that naturally go together."
  },
  "conversation-toolkit": {
    "kind": "text",
    "kicker": "Conversation example",
    "headline": "It comes down to…",
    "detail": "Explain the main factor",
    "example": "It comes down to consistent practice.",
    "description": "Start, connect and respond naturally."
  },
  "conversation-library": {
    "kind": "text",
    "kicker": "Expression library",
    "headline": "From my perspective…",
    "detail": "Opinions",
    "example": "Explore phrases by situation",
    "description": "Search phrases by purpose and formality."
  },
  "conversation-starters": {
    "kind": "text",
    "kicker": "Start an answer",
    "headline": "The way I see it…",
    "detail": "Offer a viewpoint",
    "example": "The way I see it, we need a plan.",
    "description": "Find natural openings for spoken answers."
  },
  "conversation-connectors": {
    "kind": "text",
    "kicker": "Connect two ideas",
    "headline": "Having said that…",
    "detail": "Introduce a qualification",
    "example": "Having said that, we still need evidence.",
    "description": "Link thoughts with clear transitions."
  },
  "conversation-responses": {
    "kind": "chat",
    "kicker": "Conversation example",
    "headline": "I got the job!",
    "detail": "That's great news!",
    "example": "Congratulations!",
    "description": "Learn short, natural everyday replies."
  },
  "conversation-natural": {
    "kind": "text",
    "kicker": "Natural expression",
    "headline": "It turns out that…",
    "detail": "Introduce a discovery",
    "example": "It turns out that the task was simple.",
    "description": "Speak naturally with useful expressions."
  },
  "conversation-thinking": {
    "kind": "text",
    "kicker": "Take a moment",
    "headline": "Let me think about that…",
    "detail": "Pause",
    "example": "Then give a clear answer.",
    "description": "Organize thoughts without unnecessary fillers."
  },
  "conversation-professional": {
    "kind": "text",
    "kicker": "Meeting example",
    "headline": "Just to clarify…",
    "detail": "Confirm details",
    "example": "Just to clarify, the review is tomorrow.",
    "description": "Practice workplace and interview expressions."
  },
  "conversation-storytelling": {
    "kind": "text",
    "kicker": "Story opening",
    "headline": "Before I knew it…",
    "detail": "Build a sequence",
    "example": "Before I knew it, the day was over.",
    "description": "Guide listeners through your stories."
  },
  "conversation-idioms": {
    "kind": "word",
    "kicker": "Idiom",
    "headline": "break the ice",
    "detail": "Make a social situation more comfortable",
    "example": "A simple question can break the ice.",
    "description": "Understand figurative expressions."
  },
  "conversation-phrasal-verbs": {
    "kind": "word",
    "kicker": "Phrasal verb",
    "headline": "figure out",
    "detail": "Understand or solve",
    "example": "Let's figure out what went wrong.",
    "description": "Learn multiword verbs in context."
  },
  "conversation-quiz": {
    "kind": "chat",
    "kicker": "Response challenge",
    "headline": "Shall we meet at four?",
    "detail": "Sounds good.",
    "example": "Match the intended response",
    "description": "Choose a natural conversational reply."
  },
  "conversation-alternatives": {
    "kind": "text",
    "kicker": "Vary your phrasing",
    "headline": "I think…",
    "detail": "In my view…",
    "example": "The way I see it…",
    "description": "Explore context-appropriate alternatives."
  },
  "grammar": {
    "kind": "grammar",
    "kicker": "Grammar exercise",
    "headline": "She can speaks clearly.",
    "detail": "She can speak clearly.",
    "example": "Use the base verb after can.",
    "description": "Practice corrections and learn the rule."
  },
  "grammar-mistakes": {
    "kind": "grammar",
    "kicker": "Common mistake",
    "headline": "I am agree with you.",
    "detail": "I agree with you.",
    "example": "Agree is a verb.",
    "description": "Review common mistakes with explanations."
  },
  "questions": {
    "kind": "chat",
    "kicker": "Ask a better question",
    "headline": "How was your day?",
    "detail": "What was the best part?",
    "example": "Ask a thoughtful follow-up",
    "description": "Learn questions that keep a conversation moving."
  },
  "pronunciation": {
    "kind": "sound",
    "kicker": "Sound example",
    "headline": "/θ/",
    "detail": "think · three · thin",
    "example": "Listen and copy the mouth position.",
    "description": "Learn sounds with mouth-position guidance."
  },
  "pronunciation-gym": {
    "kind": "plan",
    "kicker": "Mouth practice",
    "headline": "05:00",
    "detail": "Relax your jaw",
    "example": "Repeat sounds slowly",
    "description": "Follow guided articulation exercises."
  },
  "pronunciation-mirror": {
    "kind": "video",
    "kicker": "Mirror practice",
    "headline": "Mirror & mic",
    "detail": "Observe your mouth",
    "example": "Practice at your own pace",
    "description": "Use a camera mirror or mic when you choose."
  },
  "speech-training": {
    "kind": "plan",
    "kicker": "Speech training",
    "headline": "Warm-up routine",
    "detail": "Articulation",
    "example": "Stress & rhythm",
    "description": "Explore guided speaking drills."
  },
  "speech-pairs": {
    "kind": "sound",
    "kicker": "Sound contrast",
    "headline": "ship / sheep",
    "detail": "/ɪ/ · /iː/",
    "example": "Listen, compare, repeat.",
    "description": "Distinguish similar English sounds."
  },
  "speech-twisters": {
    "kind": "text",
    "kicker": "Articulation drill",
    "headline": "Red lorry, yellow lorry.",
    "detail": "Start slowly",
    "example": "Increase speed only when clear",
    "description": "Practice precise tongue movements."
  },
  "speech-shadowing": {
    "kind": "wave",
    "kicker": "Shadowing exercise",
    "headline": "Listen & repeat",
    "detail": "Match the rhythm",
    "example": "Repeat a short sentence",
    "description": "Imitate reference speech at your pace."
  },
  "speech-rhythm": {
    "kind": "sound",
    "kicker": "Word stress",
    "headline": "PREsent / preSENT",
    "detail": "Noun · verb",
    "example": "Notice the stressed syllable.",
    "description": "Explore stress and connected speech."
  },
  "speech-free": {
    "kind": "text",
    "kicker": "Free speaking",
    "headline": "Describe a memorable day.",
    "detail": "Speak naturally",
    "example": "Apply your practice",
    "description": "Transfer drills into real speaking."
  },
  "speech-monitor": {
    "kind": "wave",
    "kicker": "Voice monitor",
    "headline": "Waveform preview",
    "detail": "Pitch & volume",
    "example": "Illustrative signal only",
    "description": "Observe local microphone measurements."
  },
  "insights": {
    "kind": "chart",
    "kicker": "Progress overview",
    "headline": "Practice trends",
    "detail": "Sessions",
    "example": "Speaking metrics",
    "description": "Review your practice and available feedback."
  },
  "recordings": {
    "kind": "video",
    "kicker": "Video library",
    "headline": "Saved session",
    "detail": "Video · Audio · Transcript",
    "example": "Review your delivery",
    "description": "Revisit saved video sessions and transcripts."
  },
  "audio-recordings": {
    "kind": "wave",
    "kicker": "Audio library",
    "headline": "Saved voice session",
    "detail": "Playback",
    "example": "Transcript review",
    "description": "Revisit saved audio sessions and feedback."
  },
  "feedback": {
    "kind": "text",
    "kicker": "Share an idea",
    "headline": "How can we improve?",
    "detail": "Report an issue",
    "example": "Suggest a feature",
    "description": "Send feedback to the Munnicato team."
  },
  "settings": {
    "kind": "plan",
    "kicker": "Preferences",
    "headline": "Make it yours",
    "detail": "Daily learning goals",
    "example": "Account preferences",
    "description": "Manage learning and account settings."
  }
};
export const PREVIEW_DELAY=280;
export function previewPosition(row,sidebar,viewport){
 const margin=12,gap=12,width=Math.min(290,viewport.width-24),height=238;
 if(width<220||viewport.height<height+24)return null;
 const right=sidebar.right+gap,left=sidebar.left-width-gap;
 const x=right+width<=viewport.width-margin?right:left>=margin?left:null;
 if(x===null)return null;
 return {x,y:Math.max(margin,Math.min(viewport.height-height-margin,row.top+(row.height-height)/2)),width,height};
}

// Reserve rich previews for destinations that benefit from an example, not utility routes.
const RICH_PREVIEWS=new Set(['growth-journal','telephonic-conversations','inspirations','overview','studio','voice','recordings','audio-recordings','journey','coach','questions','daily-plan','vocabulary','word-combinations','conversation-toolkit','grammar','pronunciation','speech-training','body-language','presentations','listening','conversation-practice','vocal-delivery']);
Object.assign(NAVIGATION_PREVIEWS,{
 'growth-journal':{kind:'plan',kicker:'Private growth journal',headline:'Learn · Apply · Reflect',detail:'Your personal goals',example:'One meaningful next step',description:'Explore growth techniques, optional challenges and private self-assessments.'},
 'telephonic-conversations':{kind:'chat',kicker:'Telephone English',headline:'Is now a good time to talk?',detail:'Learn natural replies',example:'Sorry, could you repeat that?',description:'Learn and rehearse everyday and professional telephone exchanges.'},
 'daily-extras':{kind:'plan',kicker:'Extra practice',headline:'Optional daily goals',detail:'Choose extra activities',example:'Practice at your own pace',description:'Independent practice beyond your assigned training.'},
 inspirations:{kind:'text',kicker:'Speaking inspirations',headline:'Observe · Practise · Review',detail:'Choose a speaker technique',example:'Record your own response',description:'Learn from public talks and interviews.'},
 overview:{kind:'plan',kicker:'Your workspace',headline:'Today’s practice',detail:'See your next step',example:'Continue your training',description:'Find your daily routine and practice activity.'},
 journey:{kind:'plan',kicker:'Daily training',headline:'Your learning journey',detail:'Personalized practice',example:'Record, review and improve',description:'Follow your daily learning plan.'},
 'body-language':{kind:'video',kicker:'Body language drill',headline:'Purposeful gestures',detail:'Silent video review',example:'Use movement to support meaning',description:'Practice posture, gestures and camera presence.'},
 presentations:{kind:'text',kicker:'Presentation practice',headline:'Point → Reason → Example',detail:'Clear opening and conclusion',example:'Rehearse before recording',description:'Build structured, audience-aware presentations.'},
 listening:{kind:'wave',kicker:'Listening exercise',headline:'Listen and understand',detail:'Identify the main idea',example:'Answer a comprehension question',description:'Practice understanding reference speech.'},
 'conversation-practice':{kind:'chat',kicker:'Conversation practice',headline:'I’m not sure what you mean.',detail:'Could you clarify that?',example:'Listen before responding',description:'Practice thoughtful real-world responses.'},
 'vocal-delivery':{kind:'sound',kicker:'Vocal delivery',headline:'Pause · Emphasize',detail:'Comfortable vocal variety',example:'Match delivery to meaning',description:'Practice pauses, stress and expression.'}
});
const coachExamples={
  'live-daily':'What expression did you learn today?',
  'live-stage':'Can everyone hear me at the back?',
  'live-responses':'Thanks, that means a lot to me.',
  'live-corporate':'Tell me about a project you worked on.',
  'live-social':'What do you enjoy doing on weekends?',
  'live-telephone':'Is now a good time to talk?',
  'live-networking':'What brings you to this event?',
  'live-real-life':'Could you point me towards the station?',
  'live-communication':'How do you know the host?'
};
for(const {id,parent,label} of WORKSPACE_SUBROUTES){
  if(parent!=='live-coach')continue;
  NAVIGATION_PREVIEWS[id]={...NAVIGATION_PREVIEWS[parent],headline:label,example:coachExamples[id]};
  RICH_PREVIEWS.add(id);
}
export const hasNavigationPreview=id=>RICH_PREVIEWS.has(id)&&Boolean(NAVIGATION_PREVIEWS[id]);

// Coverage metadata for newly introduced routes; utility hover policy is unchanged.
Object.assign(NAVIGATION_PREVIEWS,{
  "playground": {
    "kind": "plan",
    "kicker": "Performance Lab",
    "headline": "Focused communication practice",
    "detail": "Choose a skill",
    "example": "Practise in short sessions",
    "description": "Explore professional speaking, listening and reasoning exercises."
  },
  "playground-conversation": {
    "kind": "chat",
    "kicker": "Conversation practice",
    "headline": "Could you clarify your concern?",
    "detail": "Respond thoughtfully",
    "example": "Ask a follow-up",
    "description": "Practise natural dialogue and thoughtful responses."
  },
  "playground-speaking": {
    "kind": "text",
    "kicker": "Speaking practice",
    "headline": "Brief your team in one minute",
    "detail": "Organise your ideas",
    "example": "Point · reason · example",
    "description": "Practise concise spoken communication."
  },
  "playground-words": {
    "kind": "word",
    "kicker": "Verbal precision",
    "headline": "Nuance",
    "detail": "Choose the precise expression",
    "example": "Explain your reasoning",
    "description": "Practise accurate vocabulary in context."
  },
  "playground-reasoning": {
    "kind": "grammar",
    "kicker": "Reasoning practice",
    "headline": "Identify the strongest argument",
    "detail": "Review the evidence",
    "example": "Explain the conclusion",
    "description": "Build coherent sentences and evaluate arguments."
  },
  "playground-listening": {
    "kind": "wave",
    "kicker": "Active listening",
    "headline": "Listen to a meeting update",
    "detail": "Recall the key decision",
    "example": "Review the details",
    "description": "Practise attention and spoken comprehension."
  },
  "playground-social": {
    "kind": "chat",
    "kicker": "Social communication",
    "headline": "Could we explore another option?",
    "detail": "Consider both perspectives",
    "example": "Respond with tact",
    "description": "Practise negotiation and respectful boundaries."
  },
  "leaderboards": {
    "kind": "chart",
    "kicker": "Optional rankings",
    "headline": "Weekly practice",
    "detail": "Compare eligible results",
    "example": "Participation is voluntary",
    "description": "Review public rankings without exposing private recordings."
  },
  "activity-insights": {
    "kind": "chart",
    "kicker": "Personal activity",
    "headline": "Active practice time",
    "detail": "Review daily consistency",
    "example": "Explore recent sessions",
    "description": "Review your recorded learning activity."
  },
  "reading-academy": {
    "kind": "text",
    "kicker": "Reading comprehension",
    "headline": "Identify the central idea",
    "detail": "Distinguish evidence and inference",
    "example": "Read and reflect",
    "description": "Practise understanding challenging passages."
  },
  "grammar-lessons": {
    "kind": "grammar",
    "kicker": "Grammar academy",
    "headline": "Subject and verb agreement",
    "detail": "Learn the rule",
    "example": "Apply it in context",
    "description": "Explore grammar lessons and worked examples."
  }
});
