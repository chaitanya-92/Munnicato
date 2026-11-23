import React from 'react';
import { useReducedMotion } from 'motion/react';

// A minimal, low-overdraw Strands-style audio field for the preview.
// SVG paths replace GPU-intensive full-screen shaders.
const strands = [
  'M -10 45 C 78 4, 106 105, 191 54 S 310 2, 420 45 S 540 86, 650 42',
  'M -10 67 C 80 25, 111 132, 198 74 S 317 29, 425 65 S 547 111, 650 68',
  'M -10 89 C 76 45, 115 152, 199 96 S 319 52, 425 88 S 554 129, 650 90',
  'M -10 111 C 80 69, 118 174, 204 120 S 324 78, 426 110 S 540 151, 650 117',
  'M -10 133 C 83 98, 120 200, 202 146 S 321 102, 430 135 S 546 178, 650 141',
];
export default function StudioStrands() {
  const reduced = useReducedMotion();
  return (
    <svg className={'ml-studio-strands' + (reduced ? ' is-static' : '')} viewBox="0 0 640 210" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="ml-strands-gradient"><stop stopColor="#9e719b" stopOpacity=".05"/><stop offset=".45" stopColor="#ef9dc8" stopOpacity=".58"/><stop offset="1" stopColor="#9c8ddc" stopOpacity=".1"/></linearGradient>
      </defs>
      {strands.map((path, index) => <path key={index} d={path} className="ml-strand-path" style={{ animationDelay: '-' + index * .7 + 's' }} fill="none" stroke="url(#ml-strands-gradient)" strokeWidth={index === 2 ? 1.75 : 1.1} />)}
    </svg>
  );
}
