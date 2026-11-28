import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SPEAKING_TOPICS,
  TOPIC_CATEGORIES,
  TOPIC_DIFFICULTIES,
  topicOfTheDay,
  pickRandomTopic,
  topicIndexPage,
  TOPIC_PAGE_SIZE,
} from '../src/config/speakingTopics.js';

test('five-minute speaking topics are real independent subjects with unique identifiers', () => {
  assert.equal(SPEAKING_TOPICS.length,330);
  assert.equal(TOPIC_CATEGORIES.length-1,22);
  assert.equal(new Set(SPEAKING_TOPICS.map(t=>t.title.toLowerCase().trim())).size,330);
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

test('new topics balance difficulty and preserve old IDs',()=>{assert.equal(SPEAKING_TOPICS[0].id,'speaking-001');assert.equal(SPEAKING_TOPICS[65].id,'speaking-066');for(const category of TOPIC_CATEGORIES.slice(1)){for(const difficulty of TOPIC_DIFFICULTIES.slice(1)){assert.ok(SPEAKING_TOPICS.filter(t=>t.category===category&&t.difficulty===difficulty).length>=4);}}});
test('bounded index keeps selected topic visible across entire library',()=>{const first=topicIndexPage(SPEAKING_TOPICS,'speaking-001');assert.equal(first.rows.length,TOPIC_PAGE_SIZE);assert.equal(first.page,0);const last=topicIndexPage(SPEAKING_TOPICS,'speaking-330');assert.equal(last.page,last.pageCount-1);assert.ok(last.rows.some(t=>t.id==='speaking-330'));assert.equal(topicIndexPage([],null).rows.length,0);});
