import {
  AudioLines,
  BookOpen,
  ClipboardList,
  Headphones,
  MessageCircle,
  ScanFace,
  Target,
} from 'lucide-react';
export const COACH_SPRING = { type: 'spring', stiffness: 430, damping: 37, mass: 0.85 };
export const COACH_SKILL_ICONS = {
  Voice: AudioLines,
  Verbal: MessageCircle,
  Storytelling: BookOpen,
  'Body language': ScanFace,
  Listening: Headphones,
  Professional: ClipboardList,
  Assessment: Target,
};
export const COACH_CATEGORIES = [
  'All',
  'Voice',
  'Verbal',
  'Storytelling',
  'Body language',
  'Listening',
  'Professional',
  'Assessment',
];
