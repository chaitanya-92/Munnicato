import { Video, Mic, TrendingUp, Library, GraduationCap } from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'studio', label: 'Studio', icon: Video, description: 'Video practice' },
  { id: 'voice', label: 'Voice Recorder', icon: Mic, description: 'Audio-only practice' },
  { id: 'coach', label: 'Coach', icon: GraduationCap, description: 'Exercises and guidance' },
  { id: 'insights', label: 'Insights', icon: TrendingUp, description: 'Your progress' },
  { id: 'recordings', label: 'Recordings', icon: Library, description: 'Your media library' },
];

export const isView = (name) => NAV_ITEMS.some(({ id }) => id === name);
