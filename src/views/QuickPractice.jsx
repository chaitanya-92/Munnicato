import React, { useState } from 'react';
import { ArrowRight, AudioLines } from 'lucide-react';
import Logo from '../components/Logo.jsx';
import SpeakingRound from '../features/journey/SpeakingRound.jsx';
import PracticeSummary from '../features/journey/PracticeSummary.jsx';
import { completedRound } from '../config/speakingRound.js';
import '../styles/learning-journey.css';
import '../styles/speaking-round.css';
import '../styles/quick-practice.css';

function localPracticeDay() {
  const date = new Date();
  const number = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000,
  );
  return { number, goal: 'general', speakingRounds: [] };
}

export default function QuickPractice() {
  const [open, setOpen] = useState(true);
  const [day, setDay] = useState(localPracticeDay);
  const [error, setError] = useState('');
  function finish(input) {
    const round = completedRound(day, input, new Date().toISOString());
    if (!round) {
      setError('Please complete all three turns and your self-review.');
      return false;
    }
    setDay((previous) => ({ ...previous, speakingRounds: [...previous.speakingRounds, round] }));
    setError('');
    return true;
  }
  return (
    <main className="quick-speaking journey-page">
      <div className="quick-speaking-inner">
        <header className="round-row">
          <a href="/#welcome" aria-label="Munnicato home">
            <Logo />
          </a>
          <span>Private session</span>
        </header>
        <section className="quick-speaking-card">
          <span className="journey-kicker">
            <AudioLines size={18} /> 5-minute speaking practice
          </span>
          <h1>Make your next answer clearer.</h1>
          <p>
            Answer a question, handle a follow-up and try your first answer again. Listen back or
            use the timer without a microphone.
          </p>
          <button className="btn btn-primary" onClick={() => setOpen(true)}>
            {day.speakingRounds.length ? 'Practise again' : 'Start speaking'}{' '}
            <ArrowRight size={16} />
          </button>
        </section>
        <PracticeSummary day={day} localOnly />
        <p className="quick-speaking-privacy">
          Your audio stays on this device. Reloading or leaving clears the session summary. For
          saved history, use <a href="/#daily-plan">Daily Practice</a> in your workspace.
        </p>
      </div>
      {open && (
        <SpeakingRound
          day={day}
          localOnly
          save={finish}
          error={error}
          onClose={() => setOpen(false)}
        />
      )}
    </main>
  );
}
