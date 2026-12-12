import { test, expect } from '@playwright/test';
import { buildTrainingDay, normalizeProfile } from '../src/config/learningJourney.js';
import { publicTraining } from '../src/config/dailyTraining.js';
import { completedRound } from '../src/config/speakingRound.js';
import { reviewCard } from '../src/config/dailyRecall.js';
import { LEARNING_CATALOG } from '../server/learning-catalog.js';

async function setup(page, { width = 1280, failOnce = false } = {}) {
  await page.setViewportSize({ width, height: 740 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => localStorage.setItem('munnicato-overview-v1', 'seen'));
  const profile = normalizeProfile({
    level: 'B1',
    communication: 'developing',
    goals: ['professional'],
    focuses: ['conversation'],
    minutes: 60,
  });
  const assignment = buildTrainingDay(profile, 3, LEARNING_CATALOG);
  const day = {
    ...assignment,
    training: publicTraining(assignment),
    reviewDeck: [
      {
        id: '2-vocabulary-0',
        origin: 2,
        kind: 'vocabulary',
        text: 'clarify',
        meaning: 'Make the point easier to understand.',
        example: 'Could you clarify your question?',
        due: 3,
        level: 0,
      },
    ],
  };
  const calls = [];
  await page.route('**/api/**', async (r) => {
    const path = new URL(r.request().url()).pathname;
    if (path === '/api/status')
      return r.fulfill({
        json: { connected: true, oauthConfigured: true, user: { id: 'qa', name: 'Learner' } },
      });
    if (path === '/api/recordings') return r.fulfill({ json: [] });
    if (path === '/api/journey') return r.fulfill({ json: { profile, day } });
    if (path === '/api/journey/practice') {
      expect(r.request().headers()['x-munnicato-journey']).toBe('1');
      const body = r.request().postDataJSON();
      calls.push(body);
      if (failOnce) {
        failOnce = false;
        return r.fulfill({ status: 503, json: { error: 'Please try saving again.' } });
      }
      if (body.type === 'round') {
        const round = completedRound(day, body, new Date().toISOString());
        expect(round).toBeTruthy();
        day.speakingRounds = [round];
      } else day.reviewDeck = reviewCard(day, body.id, body.rating);
      return r.fulfill({ json: { day, profile } });
    }
    if (
      r.request().method() === 'POST' &&
      r.request().headers()['content-type']?.includes('multipart')
    )
      throw Error('Unexpected upload');
    return r.fulfill({ json: {} });
  });
  await page.goto('/#daily-plan');
  await expect(page.getByRole('button', { name: 'Start speaking' })).toBeVisible();
  return { day, calls };
}
const button = (root, name) => root.getByRole('button', { name, exact: true });
async function timedAnswer(dialog, next) {
  await button(dialog, 'Timer only').click();
  await button(dialog, 'Finish answer').click();
  await button(dialog, next).click();
}
test('phone practice handles a failed save, persists a retry cue and leaves the full plan intact', async ({
  page,
}) => {
  const { day, calls } = await setup(page, { width: 360, failOnce: true });
  await page.evaluate(() => {
    navigator.mediaDevices.getUserMedia = () => {
      throw Error('mic accessed');
    };
  });
  await expect(page.locator('.daily-task-content')).toBeInViewport();
  await button(page, 'Start speaking').click();
  const dialog = page.getByRole('dialog', { name: 'Speaking practice' });
  await button(dialog, 'At work').click();
  await button(dialog, 'New prompt').click();
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBeTruthy();
  const question = await dialog.getByRole('heading').innerText();
  await timedAnswer(dialog, 'Next question');
  await expect(dialog.getByRole('heading')).not.toHaveText(question);
  await timedAnswer(dialog, 'Try the first question again');
  await expect(dialog.getByRole('heading')).toHaveText(question);
  await button(dialog, 'Pace & pauses').click();
  await timedAnswer(dialog, 'Compare answers');
  await expect(button(dialog, 'Save conversation')).toBeDisabled();
  await button(dialog, 'Still difficult').click();
  await button(dialog, 'Save conversation').click();
  await expect(dialog.getByRole('alert')).toHaveText('Please try saving again.');
  await button(dialog, 'Save conversation').click();
  await expect(dialog.getByRole('heading', { name: 'Conversation saved' })).toBeVisible();
  await button(dialog, 'Back to daily practice').click();
  expect(day.progress).toEqual({});
  expect(calls).toHaveLength(2);
  expect(calls[0]).toEqual(calls[1]);
  expect(calls[1].turns.every((x) => x.mode === 'timer')).toBe(true);
  await page.reload();
  await button(page, 'Practise again').click();
  await expect(dialog.getByText(/From your last practice/)).toContainText('Pause for one beat');
  await button(dialog, 'Close practice').click();
  await button(page, 'All activities').click();
  await page.getByRole('button', { name: /Daily recap/ }).click();
  await expect(page.locator('.round-summary')).toContainText('Still difficult');
  await expect(page.getByText('0 / 9 completed')).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
  ).toBeTruthy();
});

test('local recordings play side by side and only summary fields are submitted', async ({
  page,
}) => {
  const { calls } = await setup(page);
  await button(page, 'Start speaking').click();
  const dialog = page.getByRole('dialog', { name: 'Speaking practice' });
  for (const [i, next] of [
    'Next question',
    'Try the first question again',
    'Compare answers',
  ].entries()) {
    if (i === 1) {
      await timedAnswer(dialog, next);
      continue;
    }
    await button(dialog, 'Record answer').click();
    await expect(dialog.getByRole('timer')).toHaveText('00:59');
    await button(dialog, 'Stop recording').click();
    await expect(dialog.locator('audio')).toHaveAttribute('src', /^blob:/);
    await button(dialog, next).click();
  }
  await expect(dialog.locator('audio')).toHaveCount(2);
  for (const player of await dialog.locator('audio').all()) {
    await player.evaluate((el) => el.play());
  }
  expect(
    await dialog
      .locator('audio')
      .first()
      .evaluate((el) => el.paused),
  ).toBe(true);
  await button(dialog, 'Clearer').click();
  await button(dialog, 'Save conversation').click();
  await expect(dialog.getByText('Conversation saved')).toBeVisible();
  expect(calls).toHaveLength(1);
  expect(calls[0].turns.map((t) => t.mode)).toEqual(['mic', 'timer', 'mic']);
  for (const turn of calls[0].turns) expect(Object.keys(turn).sort()).toEqual(['mode', 'seconds']);
});
test('escape protects an unfinished answer and discard releases the microphone', async ({
  page,
}) => {
  const { calls } = await setup(page);
  await page.evaluate(() => {
    const open = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia = async (opts) => {
      const stream = await open(opts);
      window.testTrack = stream.getTracks()[0];
      return stream;
    };
  });
  await button(page, 'Start speaking').click();
  const dialog = page.getByRole('dialog');
  await button(dialog, 'Record answer').click();
  await expect(button(dialog, 'Stop recording')).toBeVisible();
  await page.keyboard.press('Escape');
  await button(dialog, 'Keep practising').click();
  await button(dialog, 'Close practice').click();
  await button(dialog, 'Discard & close').click();
  await expect(dialog).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => window.testTrack.readyState)).toBe('ended');
  expect(calls).toHaveLength(0);
  await expect(button(page, 'Start speaking')).toBeEnabled();
});
test('due review requires active recall, persists and can be completed on a short screen', async ({
  page,
}) => {
  const { calls } = await setup(page, { width: 320 });
  await page.setViewportSize({ width: 320, height: 520 });
  await button(page, 'Review 1 card').click();
  const dialog = page.getByRole('dialog', { name: 'Spaced review' });
  await expect(dialog.getByText('Make the point easier to understand.')).toHaveCount(0);
  await button(dialog, 'Check meaning').click();
  await expect(dialog.getByText('Make the point easier to understand.')).toBeVisible();
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBeTruthy();
  await button(dialog, 'I remembered').click();
  await expect(dialog.getByText('All caught up')).toBeVisible();
  await button(dialog, 'Back to daily practice').click();
  await page.reload();
  await expect(button(page, 'Start speaking')).toBeVisible();
  await expect(button(page, 'Review 1 card')).toHaveCount(0);
  expect(calls).toEqual([{ type: 'recall', day: 3, id: '2-vocabulary-0', rating: 'remembered' }]);
});
test('history distinguishes self-review from time and reports completed conversations', async ({
  page,
}) => {
  const { day } = await setup(page, { width: 390 });
  await page.route('**/api/journey/history', (route) =>
    route.fulfill({
      json: {
        days: [
          {
            number: day.number,
            theme: day.theme,
            reviewedCards: 3,
            speakingRounds: [
              {
                id: 'practice-1',
                title: 'My project',
                focus: 'point',
                outcome: 'clearer',
                turns: [{ seconds: 52 }, { seconds: 38 }, { seconds: 60 }],
              },
            ],
          },
          { number: 2, theme: 'Sharing a room' },
        ],
      },
    }),
  );
  await button(page, 'Manage plan').click();
  await button(page, 'View recent training days').click();
  await expect(page.getByText('Last 2 practice days')).toBeVisible();
  await expect(page.locator('.round-stats')).toContainText('02:30');
  await expect(
    page.getByRole('progressbar', { name: 'Main point retries rated clearer' }),
  ).toHaveAttribute('value', '1');
  await expect(page.getByText('My project')).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
  ).toBeTruthy();
});
test('an unavailable mic can be replaced by a timer and timeout finishes the turn', async ({
  page,
}) => {
  await setup(page);
  await page.evaluate(() => {
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new Error('Access denied'));
  });
  await button(page, 'Start speaking').click();
  const dialog = page.getByRole('dialog');
  await button(dialog, 'Record answer').click();
  await expect(dialog.getByRole('alert')).toContainText('Access denied');
  await page.clock.install();
  await button(dialog, 'Timer only').click();
  await page.clock.fastForward(61000);
  await expect(button(dialog, 'Next question')).toBeVisible();
  await expect(dialog.getByText('01:00 · Timer only')).toBeVisible();
});

test('checking one word leaves the rest of the recall exercise hidden', async ({ page }) => {
  await setup(page);
  const bank = page.getByRole('region', { name: 'Daily vocabulary' });
  await button(page, 'Hide meanings for recall').click();
  await expect(bank.locator('.daily-lesson-row-body')).toHaveCount(0);
  await button(bank, 'Check meaning').first().click();
  await expect(bank.locator('.daily-lesson-row-body')).toHaveCount(1);
  await button(bank, 'Check meaning').last().click();
  await expect(bank.locator('.daily-lesson-row-body')).toHaveCount(1);
  await expect(bank.getByRole('article').last().locator('.daily-lesson-row-body')).toBeVisible();
  await button(page, 'Reveal meanings').click();
  await expect(bank.locator('.daily-lesson-row-body')).toHaveCount(10);
});

test('standalone speaking needs no account, session request, media upload or stored history', async ({
  page,
}) => {
  const requests = [];
  await page.route('**/api/**', (route) => {
    requests.push(route.request().url());
    return route.abort();
  });
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto('/speak');
  const dialog = page.getByRole('dialog', { name: /Speaking practice/ });
  await button(dialog, 'Interview').click();
  await timedAnswer(dialog, 'Next question');
  await timedAnswer(dialog, 'Try the first question again');
  await timedAnswer(dialog, 'Compare answers');
  await button(dialog, 'Clearer').click();
  await button(dialog, 'Finish practice').click();
  await expect(dialog.getByRole('heading', { name: 'Practice complete' })).toBeVisible();
  await button(dialog, 'See session summary').click();
  await expect(page.getByText('Session summary', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
  await page.reload();
  await button(dialog, 'Close practice').click();
  await expect(page.getByText('Session summary', { exact: true })).toHaveCount(0);
  expect(requests).toEqual([]);
});
