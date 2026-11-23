import {
  Video,
  Mic,
  TrendingUp,
  Library,
  ListMusic,
  GraduationCap,
  BookOpen,
  MessageCircleQuestion,
  Lightbulb,
  Settings2,
} from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'studio', label: 'Studio', icon: Video, description: 'Video practice' },
  { id: 'voice', label: 'Voice Recorder', icon: Mic, description: 'Audio-only practice' },
  { id: 'coach', label: 'Coach', icon: GraduationCap, description: 'Exercises and guidance' },
  { id: 'topics', label: 'Speaking Topics', icon: Lightbulb, description: 'Random 5-minute talks' },
  {
    id: 'vocabulary',
    label: 'Daily Vocabulary',
    icon: BookOpen,
    description: 'Three words each day',
  },
  {
    id: 'questions',
    label: 'Better Questions',
    icon: MessageCircleQuestion,
    description: 'One question skill daily',
  },
  { id: 'insights', label: 'Insights', icon: TrendingUp, description: 'Your progress' },
  {
    id: 'recordings',
    label: 'Video Recordings',
    icon: Library,
    description: 'Saved video practice',
  },
  {
    id: 'audio-recordings',
    label: 'Audio Recordings',
    icon: ListMusic,
    description: 'Saved voice practice',
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: Settings2,
    description: 'Learning and account preferences',
  },
];

export const isView = (name) => name === 'welcome' || NAV_ITEMS.some(({ id }) => id === name);
