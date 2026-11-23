import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SPEAKING_TOPICS,
  TOPIC_CATEGORIES,
  TOPIC_DIFFICULTIES,
  topicOfTheDay,
  pickRandomTopic,
} from '../src/config/speakingTopics.js';

test('five-minute speaking topics are real independent subjects with unique identifiers', () => {
  assert.ok(SPEAKING_TOPICS.length >= 60);
  assert.equal(new Set(SPEAKING_TOPICS.map((topic) => topic.id)).size, SPEAKING_TOPICS.length);
  assert.ok(TOPIC_CATEGORIES.includes('Technology'));
  assert.ok(TOPIC_DIFFICULTIES.includes('Hard'));
  for (const topic of SPEAKING_TOPICS) {
    assert.ok(topic.title.length > 20 && topic.title.length <= 180);
    assert.ok(topic.category);
    assert.ok(['Easy', 'Medium', 'Hard'].includes(topic.difficulty));
    assert.ok(!Object.hasOwn(topic, 'prompt'));
  }
});

test('daily spotlight is deterministic for the same local date', () => {
  const date = new Date(2026, 10, 23, 12);
  assert.deepEqual(topicOfTheDay(date), topicOfTheDay(new Date(2026, 10, 23, 22)));
});

test('random selection avoids the currently selected topic when alternatives exist', () => {
  const sample = SPEAKING_TOPICS.slice(0, 3);
  assert.notEqual(pickRandomTopic(sample, sample[0].id, () => 0).id, sample[0].id);
  assert.deepEqual(pickRandomTopic([sample[0]], sample[0].id), sample[0]);
  assert.equal(pickRandomTopic([], null), null);
});
