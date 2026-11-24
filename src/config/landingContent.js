import { Video, Mic2, Target, BookOpen, Lightbulb, TrendingUp } from 'lucide-react';

export const highlights = [
  {
    icon: Video,
    heading: 'Video Studio',
    text: 'Practice in front of your camera. Replay and review how you deliver each idea.',
  },
  {
    icon: Mic2,
    heading: 'Voice Recorder',
    text: 'Keep the camera off and work on articulation, pacing and vocal clarity.',
  },
  {
    icon: Target,
    heading: 'Focused Coach',
    text: 'Pick one improvement target and follow an actionable speaking drill.',
  },
  {
    icon: BookOpen,
    heading: 'Daily Vocabulary',
    text: 'Hear useful words, make your own sentences and revisit them.',
  },
  {
    icon: Lightbulb,
    heading: 'Speaking Topics',
    text: 'Explore conversation prompts and talk through them for five minutes.',
  },
  {
    icon: TrendingUp,
    heading: 'Progress & Insights',
    text: 'Review your own sessions and track your practice over time.',
  },
];

export const landingLinks = [
  { value: 'landing-features', label: 'Platform' },
  { value: 'landing-experience', label: 'Experience' },
  { value: 'landing-pipeline', label: 'How it works' },
  { value: 'landing-faq', label: 'FAQ' },
];

export const questions = [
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
