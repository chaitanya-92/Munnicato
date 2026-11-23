import React from 'react';
import {
  AudioLines,
  BookOpen,
  Brain,
  Headphones,
  Lightbulb,
  MessagesSquare,
  Mic2,
  Sparkles,
} from 'lucide-react';

// Product capabilities, not third-party company logos or endorsements.
// The two identical rows make a seamless, compositor-only Logo Loop.
const skills = [
  { label: 'Clear speaking', icon: AudioLines },
  { label: 'Voice practice', icon: Mic2 },
  { label: 'Vocabulary', icon: BookOpen },
  { label: 'Thoughtful questions', icon: MessagesSquare },
  { label: 'Speaking topics', icon: Lightbulb },
  { label: 'Focused coaching', icon: Brain },
  { label: 'Listen & reflect', icon: Headphones },
  { label: 'Expressive delivery', icon: Sparkles },
];

export default function CommunicationLogoLoop() {
  return (
    <section
      className="ml-skill-marquee ml-logo-loop"
      aria-label="Munnicato speaking skills: clear speaking, voice practice, vocabulary, thoughtful questions, speaking topics, focused coaching, listening and expressive delivery"
    >
      <div className="ml-skill-track ml-logo-loop-track" aria-hidden="true">
        {[0, 1].map((copy) => (
          <div className="ml-skill-half ml-logo-loop-group" key={copy}>
            {skills.map(({ label, icon: Icon }) => (
              <span className="ml-skill-item ml-logo-loop-item" key={label}>
                <Icon size={22} strokeWidth={1.6} />
                <span>{label}</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
