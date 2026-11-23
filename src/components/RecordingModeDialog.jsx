import React, { useState } from 'react';
import { LayoutGroup } from 'motion/react';
import { SlidingIndicator } from './motion/PremiumMotion.jsx';
import { Video, Mic, X, ArrowRight } from 'lucide-react';
import AppModal from './AppModal.jsx';

const MODES = [
  {
    id: 'video',
    title: 'Record video',
    description: 'Practice with camera and microphone. Review your delivery and body language.',
    icon: Video,
  },
  {
    id: 'audio',
    title: 'Record voice',
    description: 'Practice pronunciation, pace and clarity using only your microphone.',
    icon: Mic,
  },
];

/** Choose a media format before opening a recorder from any coaching exercise. */
export default function RecordingModeDialog({ exercise, onChoose, onClose }) {
  const [hoveredMode, setHoveredMode] = useState(null);
  return (
    <AppModal label="Choose recording format" onClose={onClose} className="max-w-lg p-5">
      <header className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">How would you like to practice?</h2>
          <p className="mt-1 text-xs text-base-content/55">
            {exercise?.speakingTopic
              ? 'Choose video or voice. Your speaking topic will follow you into the recorder.'
              : exercise?.prompt
                ? 'Choose video or voice. Your selected exercise will carry over.'
                : 'Choose video or voice to start a new recording.'}
          </p>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-sm btn-square shrink-0"
          aria-label="Close recording choices"
          onClick={onClose}
        >
          <X size={17} />
        </button>
      </header>
      {exercise?.speakingTopic && (
        <p className="mb-4 rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm leading-5">
          <span className="font-semibold text-primary">Five-minute topic:</span>{' '}
          {exercise.speakingTopic.title}
        </p>
      )}
      {exercise?.prompt && (
        <p className="mb-4 rounded-lg border border-base-300 bg-base-200 p-3 text-xs leading-5 text-base-content/75">
          <span className="font-semibold">Exercise:</span> {exercise.prompt}
        </p>
      )}
      <LayoutGroup id="munnicato-recording-choice">
      <div className="grid gap-2 sm:grid-cols-2" onPointerLeave={() => setHoveredMode(null)}>
        {MODES.map(({ id, title, description, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-label={title}
            onClick={() => onChoose(id)}
            onPointerEnter={(event) => { if (event.pointerType !== 'touch') setHoveredMode(id); }}
            onFocus={() => setHoveredMode(id)}
            onBlur={() => setHoveredMode(null)}
            className={
              'group card motion-card-option recording-choice flex flex-col items-start gap-3 rounded-xl border border-base-300 ' +
              'bg-base-100 p-4 text-left transition-colors hover:border-primary/40 hover:bg-primary/5 ' +
              'focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary'
            }
          >
            <SlidingIndicator hovered={hoveredMode === id} rounded={false} />
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">
              <Icon size={20} />
            </span>
            <span className="block">
              <span className="block text-sm font-semibold">{title}</span>
              <span className="mt-1 block text-xs leading-5 text-base-content/60">
                {description}
              </span>
            </span>
            <span className="mt-auto flex items-center gap-1 text-xs font-semibold text-primary">
              Continue <ArrowRight size={14} />
            </span>
          </button>
        ))}
      </div>
      </LayoutGroup>
      <div className="mt-4 flex justify-end">
        <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
          Cancel
        </button>
      </div>
    </AppModal>
  );
}
