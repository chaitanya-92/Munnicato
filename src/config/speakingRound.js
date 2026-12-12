import { tracks } from '../data/conversationRounds.js';

export const turnSeconds = [60, 45, 60];
export const focusOptions = {
  point: {
    label: 'Main point',
    cue: 'Answer in one sentence before you give any background.',
    check: 'Could someone repeat your main point after the first sentence?',
    action: 'In your next conversation, give the answer first and wait a beat.',
  },
  detail: {
    label: 'Specific detail',
    cue: 'Replace a vague phrase like “it went well” with one action or result.',
    check: 'Could your listener picture what actually happened?',
    action: 'Tell someone about your day using one concrete detail they can picture.',
  },
  pause: {
    label: 'Pace & pauses',
    cue: 'Pause for one beat after the key idea. Say the next sentence a little slower.',
    check: 'Did the pause give your listener time to take in the key idea?',
    action: 'Pause after your main point on your next call. Let the other person respond.',
  },
  listen: {
    label: 'Listening',
    cue: 'Pick one word or concern from the question and address it directly.',
    check: 'Did your answer respond to the specific concern you heard?',
    action: 'Before you offer advice today, briefly check what the other person meant.',
  },
};
export const outcomes = { clearer: 'Clearer', same: 'About the same', harder: 'Still difficult' };

export function latestRound(day) {
  return day.speakingRounds?.at(-1) || day.previousRound;
}

export function suggestedFocus(day) {
  const last = latestRound(day);
  if (last && last.outcome !== 'clearer') return last.focus;
  const preferred =
    { delivery: 'pause', conversation: 'listen', listening: 'listen', language: 'detail' }[
      day.focus
    ] || 'point';
  if (!last || last.focus !== preferred) return preferred;
  const options = Object.keys(focusOptions);
  return options[(options.indexOf(preferred) + 1) % options.length];
}

function trackRotation(day) {
  const choices = {
    professional: ['interview', 'work'],
    presentation: ['presentation'],
    social: ['everyday'],
    general: ['everyday', 'work', 'interview', 'presentation'],
  };
  return choices[day.goal] || choices.general;
}

export function suggestedTrack(day) {
  const rotation = trackRotation(day);
  return rotation[(day.number - 1) % rotation.length];
}

export function sceneFor(day, track, offset = 0) {
  const { scenes } = tracks[track];
  const rotation = trackRotation(day);
  const sequence = rotation.includes(track)
    ? Math.floor((day.number - 1) / rotation.length)
    : day.number - 1;
  const index = (sequence + offset) % scenes.length;
  return scenes[index];
}

// Only store structured self-reports. Local audio and estimated audio measurements never leave the browser.
export function completedRound(day, input, now) {
  const { id, track, offset, focus, outcome, turns } = input;
  if (typeof id !== 'string' || !/^[a-zA-Z0-9-]{8,64}$/.test(id)) return null;
  if (
    typeof track !== 'string' ||
    !Object.hasOwn(tracks, track) ||
    !Number.isInteger(offset) ||
    offset < 0 ||
    offset >= tracks[track].scenes.length ||
    typeof focus !== 'string' ||
    !Object.hasOwn(focusOptions, focus) ||
    typeof outcome !== 'string' ||
    !Object.hasOwn(outcomes, outcome)
  )
    return null;
  if (
    !Array.isArray(turns) ||
    turns.length !== turnSeconds.length ||
    !turnSeconds.every(
      (max, i) =>
        Number.isInteger(turns[i]?.seconds) &&
        turns[i].seconds >= 1 &&
        turns[i].seconds <= max &&
        ['timer', 'mic'].includes(turns[i].mode),
    )
  )
    return null;
  return {
    id,
    track,
    title: sceneFor(day, track, offset).title,
    focus,
    outcome,
    turns: turns.map(({ seconds, mode }) => ({ seconds, mode })),
    completedAt: now,
  };
}

export function roundSeconds(round) {
  return round.turns.reduce((sum, turn) => sum + turn.seconds, 0);
}

export function suggestedOffset(day, track) {
  const done = new Set(day.speakingRounds?.filter((r) => r.track === track).map((r) => r.title));
  for (let i = 0; i < tracks[track].scenes.length; i++) {
    if (!done.has(sceneFor(day, track, i).title)) return i;
  }
  return 0;
}

// Journey history is in descending order. These are plan days, not a calendar streak.
export function recentPractice(history) {
  const days = history.slice(0, 7);
  const rounds = days.flatMap((day) => day.speakingRounds || []);
  const cards = days.reduce((total, d) => total + (d.reviewedCards || 0), 0);
  const skills = Object.keys(focusOptions)
    .map((focus) => {
      const attempts = rounds.filter((round) => round.focus === focus);
      return {
        focus,
        attempts: attempts.length,
        clearer: attempts.filter((round) => round.outcome === 'clearer').length,
      };
    })
    .filter((s) => s.attempts > 0);
  return {
    days: days.length,
    active: days.filter((d) => d.speakingRounds?.length).length,
    count: rounds.length,
    seconds: rounds.reduce((total, r) => total + roundSeconds(r), 0),
    cards,
    skills,
  };
}
