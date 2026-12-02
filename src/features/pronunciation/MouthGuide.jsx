import React from 'react';
import { motion } from 'motion/react';
import {useStudioMotion} from '../../components/motion/StudioMotionPolicy.jsx';
import { MOUTH_SHAPES, TONGUE_PATHS } from '../../config/pronunciation.js';

export default function MouthGuide({ lesson }) {
  const shape = MOUTH_SHAPES[lesson.shape];
  const policy=useStudioMotion();
  const transition={duration:policy.duration(220)};
  return (
    <div className="pron-mouth-guide">
      <div className="pron-diagram">
        <svg
          viewBox="0 0 170 140"
          role="img"
          aria-label={'Front mouth illustration: ' + lesson.lips}
        >
          <path
            d="M32 45 Q85 4 138 45 M32 110 Q85 148 138 110"
            stroke="currentColor"
            strokeOpacity=".14"
            strokeWidth="1.5"
            fill="none"
          />
          <motion.ellipse
            cx="85"
            cy="72"
            animate={{ rx: shape.width / 2 + 8, ry: shape.height / 2 + 8 }}
            transition={transition}
            fill="#ac5078"
          />
          <motion.ellipse
            cx="85"
            cy="72"
            animate={{ rx: shape.width / 2, ry: shape.height / 2 }}
            transition={transition}
            fill="#211522"
          />
          {lesson.shape !== 'round' && lesson.shape !== 'relaxed-round' && (
            <path d="M64 64 Q85 58 106 64 L104 70 H66 Z" fill="#f3e7e6" />
          )}
          {shape.tongue === 'dental' && (
            <path d="M71 74 Q85 66 99 74 L97 82 Q85 89 73 82Z" fill="#ed9cae" />
          )}
          {shape.lipContact && (
            <path d="M62 73 Q85 66 108 73" stroke="#ef9bb8" strokeWidth="5" strokeLinecap="round" />
          )}
        </svg>
        <span>Front view · lips and jaw</span>
      </div>
      <div className="pron-diagram">
        <svg
          viewBox="0 0 170 140"
          role="img"
          aria-label={'Side mouth illustration: ' + lesson.tongue}
        >
          <path
            d="M35 22 Q77 9 107 34 L122 49 L126 63 L119 68 L127 80 L117 88 L120 112 Q85 135 41 120Z"
            fill="currentColor"
            fillOpacity=".05"
            stroke="currentColor"
            strokeOpacity=".22"
          />
          <path
            d="M43 53 Q74 37 104 53 L112 64 M113 83 L121 84 M42 112 Q79 125 111 106"
            fill="none"
            stroke="currentColor"
            strokeOpacity=".48"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M105 54 L118 56 L118 67 L108 67Z M108 89 L120 88 L118 99 L108 99Z"
            fill="#e9dfdf"
          />
          <motion.path
            d={TONGUE_PATHS[shape.tongue]}
            initial={false}
            animate={{ d: TONGUE_PATHS[shape.tongue] }}
            transition={transition}
            stroke="#d5739e"
            strokeWidth="10"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M131 70 H151 M145 65 L151 70 L145 75"
            fill="none"
            stroke="#a4a6ad"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity=".65"
          />
        </svg>
        <span>Side view · tongue position</span>
      </div>
      <p className="pron-diagram-note">
        Simplified reference drawings, not an anatomical scan. Follow the movement instructions and
        keep the jaw comfortable.
      </p>
    </div>
  );
}
