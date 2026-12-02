import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isWordPracticed,
  normalizedPracticedWords,
  updateWordPractice,
} from '../src/lib/vocabularyProgress.js';
import { isGoogleEnglishVoice, recommendedGoogleVoice, selectGoogleVoice, isStandardGoogleVoice } from '../src/lib/googleVoices.js';

test('marking a vocabulary word never modifies the status of another card', () => {
  const initial = [];
  const once = updateWordPractice(initial, 'Context', true);
  assert.deepEqual(once, ['context']);
  assert.equal(isWordPracticed(once, 'Context'), true);
  assert.equal(isWordPracticed(once, 'Perspective'), false);
  assert.equal(isWordPracticed(once, 'Elaborate'), false);
  const twice = updateWordPractice(once, 'Perspective', true);
  assert.deepEqual(twice, ['context', 'perspective']);
  assert.equal(isWordPracticed(twice, 'Elaborate'), false);
  const undo = updateWordPractice(twice, 'Context', false);
  assert.deepEqual(undo, ['perspective']);
  assert.deepEqual(initial, []);
});

test('practice updates normalize spelling exactly and never add duplicate entries', () => {
  assert.deepEqual(normalizedPracticedWords(['CONTExT', 'context ', ' Perspective ']), [
    'context',
    'perspective',
  ]);
  assert.deepEqual(updateWordPractice(['context'], 'Context', true), ['context']);
  assert.equal(isWordPracticed(['contextual'], 'Context'), false);
});

test('Google-only filter excludes novelty voices, other providers and non-English Google voices', () => {
  const voices = [
    { name: 'Cellos', lang: 'en-US', voiceURI: '1' },
    { name: 'Google US English', lang: 'en-US', voiceURI: '2' },
    { name: 'Google UK English Female', lang: 'en-GB', voiceURI: '3' },
    { name: 'Google español', lang: 'es-ES', voiceURI: '4' },
    { name: 'Microsoft Jenny', lang: 'en-US', voiceURI: '5' },
    { name: 'Boing', lang: 'en-US', voiceURI: '6' },
  ];
  const choices = voices.filter(isGoogleEnglishVoice);
  assert.deepEqual(
    choices.map((v) => v.name),
    ['Google US English', 'Google UK English Female'],
  );
  assert.equal(recommendedGoogleVoice(choices)?.voiceURI, '2');
  assert.equal(recommendedGoogleVoice([]), null);
});

test('British and American preferences never silently switch accents or providers',()=>{
 const us={name:'Google US English',lang:'en-US',voiceURI:'us'};
 const uk={name:'Google UK English Female',lang:'en-GB',voiceURI:'uk'};
 const other={name:'Google Indian English',lang:'en-IN',voiceURI:'in'};
 assert.equal(isStandardGoogleVoice(other),false);
 assert.equal(selectGoogleVoice([uk,us,other],'auto-us'),us);
 assert.equal(selectGoogleVoice([us,uk,other],'auto-gb'),uk);
 assert.equal(selectGoogleVoice([us,other],'auto-gb'),null);
 assert.equal(selectGoogleVoice([uk],'us'),null);
 assert.equal(selectGoogleVoice([other],'auto'),null);
 assert.equal(selectGoogleVoice([uk],'auto'),uk);
});
