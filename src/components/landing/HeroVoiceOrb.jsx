import React, { memo } from 'react';

// Use the existing CSS illustration rather than allocating a WebGL context
// for a decorative landing-page element.
function HeroVoiceOrb() {
  return (
    <div className="ml-window-strands ml-voice-orb ml-performance-orb" aria-hidden="true">
      <div className="ml-static-voice-orb"><span /></div>
    </div>
  );
}
export default memo(HeroVoiceOrb);
