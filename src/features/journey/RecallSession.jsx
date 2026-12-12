import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, Check } from 'lucide-react';
import { ListenButton } from './JourneyControls.jsx';
import { dueCards } from '../../config/dailyRecall.js';
import PracticeDialog from './PracticeDialog.jsx';

function ReviewItem({ card, save, saving, error }) {
  const [show, setShow] = useState(false);
  const rate = (rating) => save({ type: 'recall', id: card.id, rating });
  return (
    <>
      <section className="round-prompt">
        <span className="journey-kicker">
          Day {card.origin} · {card.kind === 'expressions' ? 'Expression' : 'Word'}
        </span>
        <h2>{card.text}</h2>
        <ListenButton compact text={card.text} />
      </section>
      <p>Say the meaning from memory, then use it in a sentence about your life.</p>
      {!show ? (
        <button type="button" className="btn btn-primary" onClick={() => setShow(true)}>
          Check meaning
        </button>
      ) : (
        <>
          <section className="round-note">
            <strong>{card.meaning}</strong>
            {card.example && (
              <>
                <p>{card.example}</p>
                <ListenButton compact text={card.example} />
              </>
            )}
          </section>
          <div className="round-actions">
            <button
              type="button"
              className="btn btn-outline"
              disabled={saving}
              onClick={() => rate('again')}
            >
              <RotateCcw size={15} /> Again
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={saving}
              onClick={() => rate('remembered')}
            >
              <Check size={15} /> I remembered
            </button>
          </div>
          <small>
            Again brings this back next practice day.{' '}
            {card.level === 2
              ? 'One more successful recall finishes this card.'
              : 'Remembered brings it back after ' + [3, 7][card.level] + ' practice days.'}
          </small>
          {error && <p role="alert">{error}</p>}
        </>
      )}
    </>
  );
}

export default function RecallSession({ day, onClose, onPendingChange, ...props }) {
  const cards = dueCards(day);
  const done = day.reviewDeck.filter((card) => card.reviewedOn === day.number).length;
  return (
    <PracticeDialog title="Spaced review" {...{ onClose, onPendingChange }} saving={props.saving}>
      <div className="round-body">
        {cards.length ? (
          <>
            <div className="round-row">
              <strong aria-live="polite">{cards.length} left</strong>
              <small>{done} reviewed today</small>
            </div>
            <progress value={done} max={done + cards.length} aria-label="Cards reviewed" />
            <ReviewItem key={cards[0].id} card={cards[0]} {...props} />
          </>
        ) : (
          <div className="round-finish" role="status">
            <CheckCircle2 size={36} />
            <h2>All caught up</h2>
            <p>
              You reviewed {done} {done === 1 ? 'card' : 'cards'} today. Your choices are saved.
            </p>
            <button className="btn btn-primary" onClick={onClose}>
              Back to daily practice
            </button>
          </div>
        )}
      </div>
    </PracticeDialog>
  );
}
