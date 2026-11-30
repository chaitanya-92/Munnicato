import { Video, Mic2, Route, BookOpen, MessageCircleQuestion, TrendingUp, AudioLines, Headphones, PersonStanding, Presentation, SpellCheck, CalendarCheck, MessagesSquare, Target, Lightbulb, LayoutDashboard, Sparkles } from 'lucide-react';

export const highlights = [
  { icon: LayoutDashboard, heading: 'Overview', text: 'See your next training activity, daily goals and saved practice at a glance.', destination: 'overview', label: 'YOUR WORKSPACE' },
  { icon: Sparkles, heading: 'Speaking Inspirations', text: 'Study 20 curated speaker profiles and apply techniques through original practice exercises.', destination: 'inspirations', label: 'LEARN FROM SPEAKERS' },
  { icon: Video, heading: "Video Studio", text: "Record five-minute talks. Review audio, muted video and full playback.", destination: "studio", label: "RECORD & REVIEW" },
  { icon: Mic2, heading: "Voice Recorder", text: "Practice without a camera and revisit your saved audio sessions.", destination: "voice", label: "VOICE PRACTICE" },
  { icon: Route, heading: "My Learning Journey", text: "Choose your level, goals and focus for a personalized daily learning program.", destination: "journey", label: "PERSONALIZED LEARNING" },
  { icon: BookOpen, heading: "Vocabulary & Expressions", text: "Build practical vocabulary, collocations and natural conversational phrases.", destination: "vocabulary", label: "LANGUAGE" },
  { icon: MessageCircleQuestion, heading: "Better Questions", text: "Learn thoughtful questions and practice conversational responses.", destination: "questions", label: "CONVERSATION" },
  { icon: TrendingUp, heading: "Progress & Insights", text: "Review actual practice history, transcripts and available feedback.", destination: "insights", label: "PROGRESS" },
  { icon: AudioLines, heading: "Pronunciation Studio", text: "Observe mouth positions, repeat sounds and practice with mirror and mic.", destination: "pronunciation", label: "ARTICULATION" },
  { icon: Headphones, heading: "Listening Academy", text: "Listen to reference speech, answer comprehension questions and retell ideas.", destination: "listening", label: "LISTENING" },
  { icon: PersonStanding, heading: "Body Language", text: "Observe animated movement references, rehearse gestures and review your delivery.", destination: "body-language", label: "PHYSICAL PRESENCE" },
  { icon: Presentation, heading: "Presentation Skills", text: "Learn structured openings, purposeful gestures, slide delivery and audience questions.", destination: "presentations", label: "PRESENTATIONS" },
  { icon: SpellCheck, heading: "Grammar", text: "Correct common speaking mistakes and understand the rule behind each correction.", destination: "grammar", label: "LANGUAGE ACCURACY" },
  { icon: CalendarCheck, heading: "Daily Practice", text: "Follow your personalized daily training, then explore optional practice targets.", destination: "daily-plan", label: "DAILY TRAINING" },
  { icon: MessagesSquare, heading: "Conversation Practice", text: "Practice active listening, clarification and respectful responses.", destination: "conversation-practice", label: "INTERACTION" },
  { icon: AudioLines, heading: "Vocal Delivery", text: "Develop natural emphasis, comfortable vocal variety and purposeful pauses.", destination: "vocal-delivery", label: "EXPRESSION" },
  { icon: Target, heading: "Communication Coach", text: "Choose one improvement target and follow an actionable speaking drill.", destination: "coach", label: "COACHING" },
  { icon: Lightbulb, heading: "Speaking Topics", text: "Explore prompts and practice expressing your ideas in five minutes.", destination: "topics", label: "SPEAKING" },
];

export const landingLinks = [
  { value: 'landing-features', label: 'Platform' },
  { value: 'landing-pipeline', label: 'How it works' },
  { value: 'landing-transform', label: 'Practice' },
  { value: 'landing-experience', label: 'Experience' },
  { value: 'landing-faq', label: 'FAQ' },
];

export const questions = [
  { q: 'Where should I start?', a: 'Start in Daily Practice. Create a personalized plan after signing in, then return each day to complete your assigned activities. My Learning Journey lets you edit your plan; Extra Practice is optional.' },
  { q: 'Can I learn from great speakers?', a: 'Speaking Inspirations contains 20 curated profiles from India and around the world, reference talks or interviews, and original recording exercises. Develop your own style rather than copying someone’s voice.' },
  { q: 'How does personalized learning work?', a: 'Choose a level, communication goal and daily commitment in My Learning Journey. Follow assigned activities and review your own progress.' },
  { q: 'Can I practice gestures and presentations?', a: 'Yes. Body Language and Presentation Skills include simplified animated movement references, guided five-minute rehearsals and self-review.' },
  { q: 'Which voice is used for learning audio?', a: 'Updated reference speech uses Google English voices exposed by your browser. Select a voice and delivery preference in Settings → Voice. Availability depends on your device and browser; other voices are not used as a fallback.' },
  { q: 'Does Munnicato automatically assess my body language?', a: 'No. Movement guides are educational illustrations. Visual delivery is reviewed by you; transcript-based coaching is separate.' },
  {
    q: 'Do I need a camera to practice?',
    a: 'No. Munnicato has a dedicated voice-only recorder as well as the video studio.',
  },
  {
    q: 'Where are recordings stored?',
    a: 'Your saved audio and video originals live in your connected Google Drive. Munnicato stores practice history, recording references and feedback separately. Saving requires audio transcription and text-based feedback processing with your confirmation.',
  },
  {
    q: 'Is transcription required to save a recording?',
    a: 'Yes. Before saving, confirm audio processing by the configured provider (Groq or OpenAI). Your original stays in Google Drive and the transcript is stored in your practice history. You can review or download a local recording without submitting it.',
  },
  {
    q: 'Can anyone open the private workspace?',
    a: 'Sign in with Google to open your personal workspace. Access may be limited during a private rollout. Other users cannot browse your recording library.',
  },
];
