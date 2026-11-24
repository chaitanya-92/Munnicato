import React, { memo } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Bookmark, CheckCircle2 } from 'lucide-react';

function QuestionResultCard({ question, progress, onOpen, onSaved, selected, reduced }) {
  const bookmarked = Boolean(progress?.bookmarked);
  return (
    <motion.article
      key={question.id}
      layoutId={'academy-focus-library-' + question.id}
      className={'academy-result' + (selected ? ' is-selected' : '')}
      initial={reduced ? false : { opacity: 0, y: 7 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
      transition={{ duration: reduced ? 0 : 0.18 }}
    >
      <button
        type="button"
        className="academy-result-open"
        id={'academy-question-' + question.id}
        aria-label={'Practice ' + question.title}
        onClick={() => onOpen(question, 'library')}
      >
        <span className="academy-result-topic">
          {question.category} / {question.topic} <i /> {question.difficulty}
        </span>
        <strong>{question.title}</strong>
        <small>{question.text}</small>
        <span className="academy-result-footer">
          <span>{question.source}</span>
          {progress?.completed && (
            <span className="academy-result-completed">
              <CheckCircle2 size={13} /> Practiced
            </span>
          )}
        </span>
      </button>
      <div className="academy-result-side">
        <button
          type="button"
          className={'academy-save' + (bookmarked ? ' is-saved' : '')}
          aria-label={(bookmarked ? 'Remove bookmark ' : 'Bookmark ') + question.title}
          aria-pressed={bookmarked}
          onClick={() => onSaved(question.id)}
        >
          <Bookmark size={17} fill={bookmarked ? 'currentColor' : 'none'} />
        </button>
        <button
          type="button"
          className="academy-open-arrow"
          aria-label={'Open ' + question.title}
          onClick={() => onOpen(question, 'library')}
        >
          <ArrowRight size={17} />
        </button>
      </div>
    </motion.article>
  );
}

export default memo(QuestionResultCard);
