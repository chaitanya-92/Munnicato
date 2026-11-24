import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SOUND_LESSONS,
  MOUTH_SHAPES,
  TONGUE_PATHS,
  PRACTICE_STAGES,
  PRONUNCIATION_PASSAGES,
} from '../src/config/pronunciation.js';
test('every pronunciation lesson has unique sound, valid diagram and practice content', () => {
  assert.equal(new Set(SOUND_LESSONS.map((lesson) => lesson.id)).size, SOUND_LESSONS.length);
  for (const lesson of SOUND_LESSONS) {
    assert.ok(MOUTH_SHAPES[lesson.shape]);
    assert.ok(TONGUE_PATHS[MOUTH_SHAPES[lesson.shape].tongue]);
    assert.ok(lesson.words.length >= 3 && lesson.pairs.length >= 2 && lesson.sentence);
  }
});
test('guided exercise is five minutes and reading text is supplied', () => {
  assert.equal(
    PRACTICE_STAGES.reduce((total, stage) => total + stage.seconds, 0),
    300,
  );
  assert.ok(PRONUNCIATION_PASSAGES.every((passage) => passage.text.length > 80));
});
