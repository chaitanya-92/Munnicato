import { BookOpen, Headphones, Lightbulb, Mic2, ShieldCheck } from 'lucide-react';

export const SPEAKING_PIPELINE_NODES = [
  {
    id: 'topic',
    title: 'Pick a topic',
    subtitle: 'A starting point',
    detail:
      'Choose a five-minute speaking topic, a coaching drill, or speak freely about something that matters to you.',
    eyebrow: '01 / PREPARE',
    icon: Lightbulb,
    position: 'topic',
  },
  {
    id: 'record',
    title: 'Record your take',
    subtitle: 'Voice or video',
    detail:
      'Give yourself five minutes to speak. Use the camera when you want to work on presence, or record audio to focus on your voice.',
    eyebrow: '02 / CAPTURE',
    icon: Mic2,
    position: 'record',
  },
  {
    id: 'replay',
    title: 'Watch & listen',
    subtitle: 'Replay privately',
    detail:
      'Return to a recording from your private library. Notice the pacing, clarity and structure of your actual delivery.',
    eyebrow: '03 / REVISIT',
    icon: Headphones,
    position: 'replay',
  },
  {
    id: 'reflect',
    title: 'Reflect yourself',
    subtitle: 'One useful takeaway',
    detail:
      'Pick one thing to improve next time. You do not need an AI score to make thoughtful, measurable progress.',
    eyebrow: '04A / REFLECT',
    icon: BookOpen,
    position: 'reflect',
  },
  {
    id: 'coach',
    title: 'Optional AI feedback',
    subtitle: 'Only with consent',
    detail:
      'If AI speech feedback is configured and you opt in, use it as an additional perspective. Otherwise, continue with your own review.',
    eyebrow: '04B / OPTIONAL',
    icon: ShieldCheck,
    position: 'coach',
  },
];
export const SPEAKING_PIPELINE_PATHS = [
  { id: 'topic-record', from: 'topic', to: 'record', d: 'M 270 215 C 286 215 305 215 324 215' },
  { id: 'record-replay', from: 'record', to: 'replay', d: 'M 558 215 C 574 215 602 215 624 215' },
  { id: 'replay-reflect', from: 'replay', to: 'reflect', d: 'M 858 215 C 897 215 898 116 936 116' },
  { id: 'replay-coach', from: 'replay', to: 'coach', d: 'M 858 215 C 897 215 898 314 936 314' },
];

