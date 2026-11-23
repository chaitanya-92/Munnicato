import React, { memo } from 'react';
import { Eye, Mic2, Target } from 'lucide-react';
function CoachingJourney() {
  const steps = [
    { label: 'Record', detail: 'Capture an honest take', icon: Mic2 },
    { label: 'Review', detail: 'Watch or listen back', icon: Eye },
    { label: 'Improve', detail: 'Repeat one focused drill', icon: Target },
  ];
  return (
    <aside className="coaching-journey" aria-label="Coaching journey">
      <span className="coaching-kicker">YOUR PRACTICE LOOP</span>
      <h2>Deliberate progress.</h2>
      <ol>
        {steps.map(({ label, detail, icon: Icon }, index) => (
          <li key={label}>
            <div className="coaching-journey-mark">
              <Icon size={17} />
            </div>
            <div>
              <strong>{label}</strong>
              <small>{detail}</small>
            </div>
            <span className="coaching-journey-index">{String(index + 1).padStart(2, '0')}</span>
          </li>
        ))}
      </ol>
      <p>Practice is measured from saved work—not a decorative completion animation.</p>
    </aside>
  );
}

export default memo(CoachingJourney);
