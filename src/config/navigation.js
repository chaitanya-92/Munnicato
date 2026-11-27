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
  AudioLines,
  CalendarCheck,
  SpellCheck,
  MessageSquare,
} from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'daily-plan', label: 'Daily Practice', icon: CalendarCheck, description: 'Daily goals and learning library' },
  { id: 'studio', label: 'Studio', icon: Video, description: 'Video practice' },
  { id: 'voice', label: 'Voice Recorder', icon: Mic, description: 'Audio-only practice' },
  { id: 'coach', label: 'Coach', icon: GraduationCap, description: 'Exercises and guidance' },
  {
    id: 'pronunciation',
    label: 'Pronunciation Studio',
    icon: AudioLines,
    description: 'Mouth movements and vocal projection',
  },
  { id: 'topics', label: 'Speaking Topics', icon: Lightbulb, description: 'Random 5-minute talks' },
  {
    id: 'vocabulary',
    label: 'Daily Vocabulary',
    icon: BookOpen,
    description: 'Personalized daily words and pronunciation',
  },
  { id: 'grammar', label: 'Daily Grammar', icon: SpellCheck, description: 'Grammar practice and common speaking mistakes' },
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
  { id: 'feedback', label: 'Feedback', icon: MessageSquare, description: 'Report issues and suggest improvements' },
  {
    id: 'settings',
    label: 'Settings',
    icon: Settings2,
    description: 'Learning and account preferences',
  },
];

export const isView = (name) => name === 'welcome' || name === 'admin' || NAV_ITEMS.some(({ id }) => id === name);

export const NAV_GROUPS = [
  { label: 'Practice', items: ['daily-plan', 'studio', 'voice', 'coach', 'pronunciation', 'topics'] },
  { label: 'Learn', items: ['vocabulary', 'grammar', 'questions'] },
  { label: 'Your activity', items: ['insights', 'recordings', 'audio-recordings'] },
  { label: 'Account', items: ['feedback', 'settings'] },
];
