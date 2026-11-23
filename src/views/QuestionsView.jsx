import React, { useMemo, useState } from 'react';
import { Check, MessageCircleQuestion, ArrowRight, Mic } from 'lucide-react';
import useDailyLearning from '../hooks/useDailyLearning.js';
import { dailyLearning } from '../config/dailyLearning.js';

export default function QuestionsView({ connected, onPractice }) {
  const { date, state, loading, saving, error, save } = useDailyLearning(connected);
  const { question } = useMemo(() => dailyLearning(date), [date]);
  const [response, setResponse] = useState('');
  const [showExample, setShowExample] = useState(false);

  return (
    <section className="max-w-4xl mx-auto pt-5 pb-8 space-y-4" aria-label="Ask better questions">
      <header className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-lg font-semibold">Ask Better Questions</h1>
          <p className="text-xs text-base-content/55 mt-1">
            One questioning skill every day: listen, clarify, follow up and stay curious.
          </p>
        </div>
        <span className="badge badge-primary badge-outline">{date}</span>
      </header>
      {!connected && (
        <p className="alert bg-base-200 border border-base-300 text-xs">
          Sign in to save question practice across devices.
        </p>
      )}
      {error && (
        <p role="alert" className="alert alert-error text-sm">
          {error}
        </p>
      )}
      <article className="card bg-base-100 border border-base-300 p-4 md:p-6 space-y-4 ui-reveal">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 text-primary p-2">
            <MessageCircleQuestion size={20} />
          </div>
          <div>
            <p className="text-[11px] text-primary font-semibold">TODAY'S QUESTION SKILL</p>
            <h2 className="text-base font-semibold">{question.title}</h2>
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-3 text-sm">
          <div className="rounded-lg bg-base-200 p-3">
            <p className="text-xs text-base-content/50 mb-1">Instead of</p>
            <p>“{question.weak}”</p>
          </div>
          <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
            <p className="text-xs text-primary mb-1">Try this structure</p>
            <p className="font-medium">{question.pattern}</p>
          </div>
        </div>
        <div className="rounded-lg border border-base-300 p-3">
          <p className="text-xs text-base-content/55 mb-2">Today's challenge</p>
          <p className="text-sm">{question.challenge}</p>
        </div>
        <label className="block text-xs font-medium" htmlFor="question-draft">
          Write one better question
        </label>
        <textarea
          id="question-draft"
          value={response}
          maxLength={500}
          onChange={(event) => setResponse(event.target.value)}
          className="textarea textarea-bordered w-full text-sm"
          rows={3}
          placeholder="Your specific, respectful question..."
        />
        <div className="flex flex-wrap gap-2 justify-between items-center">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setShowExample((visible) => !visible)}
          >
            {showExample ? 'Hide example' : 'See an example'}
          </button>
          <div className="flex gap-2 flex-wrap">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={!response.trim()}
              onClick={() =>
                onPractice({
                  mode: 'free',
                  prompt:
                    'Ask this question clearly and explain why it is useful: ' + response.trim(),
                })
              }
            >
              <Mic size={15} /> Speak in Studio
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={
                saving || loading || !connected || !response.trim() || state.questionPracticed
              }
              onClick={() => save({ questionPracticed: true })}
            >
              <Check size={15} />
              {state.questionPracticed ? 'Completed today' : 'Mark practiced'}
            </button>
          </div>
        </div>
        {showExample && (
          <div className="rounded-lg bg-base-200 p-3 text-sm">
            <p className="font-medium text-xs mb-1">Example</p>
            <p>“{question.example}”</p>
          </div>
        )}
        <p className="text-[11px] text-base-content/45">
          This exercise tracks completion, not the quality of your question. Apply it in real
          conversations to improve.
        </p>
      </article>
    </section>
  );
}
