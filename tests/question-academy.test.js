import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BUILTIN_QUESTIONS, CORE_QUESTIONS, getDailyAcademyQuestion,
  getDailyQuestionQueue, getQuestionCollections,
} from '../src/config/questionAcademy.js';
import { QUESTION_SKILLS } from '../src/config/dailyLearning.js';
import { gradeVerifiedQuestion } from '../server/question-grading.js';

test('Question Academy keeps every original daily communication question skill', () => {
  assert.equal(CORE_QUESTIONS.length, QUESTION_SKILLS.length);
  assert.ok(CORE_QUESTIONS.every((q) => q.text && q.pattern && q.example));
  assert.equal(new Set(BUILTIN_QUESTIONS.map((q) => q.id)).size, BUILTIN_QUESTIONS.length);
  assert.equal(BUILTIN_QUESTIONS.filter((q) => q.keyVerified).length, 0);
});
test('daily selection is deterministic for the same date and progress snapshot', () => {
  const date = '2026-11-24';
  assert.deepEqual(getDailyAcademyQuestion(date), getDailyAcademyQuestion(date));
  const baseline = getDailyQuestionQueue(BUILTIN_QUESTIONS, {}, date);
  assert.equal(baseline.length, 6);
  assert.deepEqual(baseline, getDailyQuestionQueue(BUILTIN_QUESTIONS, {}, date));
  const complete = { [baseline[0].id]: { completed: true, attemptCount: 1 } };
  assert.notEqual(getDailyQuestionQueue(BUILTIN_QUESTIONS, complete, date)[0].id, baseline[0].id);
});
test('revision and saved collections follow real user progress', () => {
  const question = CORE_QUESTIONS[0];
  assert.equal(getQuestionCollections(question).includes('Saved Questions'), false);
  const collections = getQuestionCollections(question, { bookmarked: true, completed: true });
  assert.ok(collections.includes('Saved Questions'));
  assert.ok(collections.includes('Previously Completed'));
});
test('unverified grammar and communication are never graded', () => {
  assert.deepEqual(gradeVerifiedQuestion({
    type:'multiple-choice', answerKey:'Option B', keyVerified:false,
  }, 'Option B'), { correctness:null, referenceAnswer:null, explanation:null });
  assert.equal(gradeVerifiedQuestion({
    type:'communication', answerKey:'great', keyVerified:true,
    verificationSource:'Teacher notes',
  }, 'great').correctness, null);
});
test('only explicitly sourced verified grammar answers receive a correctness result', () => {
  const question = {
    type:'fill-blank', answerKey:'Where', keyVerified:true,
    verificationSource:'User-supplied, verified lesson', explanation:'Where asks about place.',
  };
  assert.deepEqual(gradeVerifiedQuestion(question, ' where '), {
    correctness:true, referenceAnswer:'Where',
    explanation:'Where asks about place.',
    verificationSource:'User-supplied, verified lesson',
  });
  assert.equal(gradeVerifiedQuestion(question, 'why').correctness, false);
});
