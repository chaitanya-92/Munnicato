import { test, expect } from '@playwright/test';

const learningSettings = {
  enabled: false,
  words: true,
  phrases: true,
  questions: true,
  intervalSeconds: 45,
  displaySeconds: 12,
  presentation: 'card',
  pauseDuringRecording: true,
};
async function mockAccount(page) {
  let questionProgress = {};
  let attempts = {};
  let daily = { practicedWords: [], questionPracticed: false };
  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        connected: true,
        oauthConfigured: true,
        user: { id: 'academy-qa', name: 'Academy QA', email: 'academy@test.invalid' },
      }),
    }),
  );
  await page.route('**/api/settings', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(learningSettings),
    }),
  );
  await page.route('**/api/recordings', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: '[]',
    }),
  );
  await page.route('**/api/daily-learning/*', async (route) => {
    if (route.request().method() === 'PUT') {
      const data = route.request().postDataJSON();
      daily = { ...daily, ...data };
    }
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ date: '2026-11-24', ...daily }),
    });
  });
  await page.route('**/api/question-academy', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ questions: [], progress: questionProgress }),
    }),
  );
  await page.route(/\/api\/question-academy\/[^/]+\/attempts(?:\?.*)?$/, async (route) => {
    const questionId = decodeURIComponent(
      new URL(route.request().url()).pathname.split('/').at(-2),
    );
    if (route.request().method() === 'POST') {
      const data = route.request().postDataJSON();
      const entry = {
        id: 'test-' + Date.now(),
        response: data.response,
        createdAt: new Date().toISOString(),
        correctness: null,
        feedback: null,
      };
      attempts[questionId] = [entry, ...(attempts[questionId] || [])];
      questionProgress[questionId] = {
        ...questionProgress[questionId],
        completed: true,
        attemptCount: (questionProgress[questionId]?.attemptCount || 0) + 1,
        lastAttemptAt: entry.createdAt,
        draft: '',
      };
      return route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({ attempt: entry, progress: questionProgress[questionId] }),
      });
    }
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(attempts[questionId] || []),
    });
  });
  await page.route(/\/api\/question-academy\/[^/]+$/, async (route) => {
    const id = decodeURIComponent(new URL(route.request().url()).pathname.split('/').at(-1));
    const data = route.request().postDataJSON() || {};
    questionProgress[id] = { ...questionProgress[id], ...data };
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(questionProgress[id]),
    });
  });
  return { getProgress: () => questionProgress };
}

test('Atlas Discovery contains wheel movement and hides the ornamental arc', async ({ page }) => {
  await mockAccount(page);
  await page.setViewportSize({ width: 1525, height: 770 });
  await page.goto('/#topics');
  const arc = page.locator('.atlas-arc');
  await expect(arc).toBeVisible();
  await expect(page.locator('.atlas-arc-track')).toBeHidden();
  await arc.locator('.atlas-arc-surface').focus();
  const before = await page.evaluate(() => document.scrollingElement.scrollTop);
  await arc.hover();
  await page.mouse.wheel(0, 420);
  await expect
    .poll(async () => page.evaluate(() => document.scrollingElement.scrollTop))
    .toBe(before);
  const viewport = await page.evaluate(() => ({
    height: document.documentElement.scrollHeight,
    view: innerHeight,
    index: getComputedStyle(document.querySelector('.atlas-index-scroll')).overflowY,
  }));
  expect(viewport.height).toBeLessThanOrEqual(viewport.view + 20);
  expect(viewport.index).toBe('auto');
});

test('Question Academy browse, select, answer, submit, review and revisit remain real', async ({
  page,
}) => {
  const api = await mockAccount(page);
  await page.goto('/#questions');
  await expect(page.getByRole('heading', { name: /Better Questions/ })).toBeVisible();
  await expect(page.getByText('What do you think about this?',{exact:true})).toBeVisible();
  await page.getByRole('button', { name: 'Question Library', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Question repository' })).toBeVisible();
  await page.getByRole('searchbox', { name: 'Search question repository' }).fill('open-ended');
  await expect(
    page.getByRole('button', { name: /Practice Ask an open-ended question/ }),
  ).toBeVisible();
  await page.getByRole('button', { name: /Practice Ask an open-ended question/ }).click();
  const dialog = page.getByRole('dialog', { name: /Practice: Ask an open-ended question/ });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: /Write your answer/ }).click();
  await dialog
    .getByRole('textbox', { name: 'Your response' })
    .fill('What motivated you to choose that path?');
  await dialog.getByRole('button', { name: 'Submit practice' }).click();
  await expect(dialog.getByText('Practice submitted.')).toBeVisible();
  expect(api.getProgress()['skill-02']?.completed).toBe(true);
  await dialog.getByRole('button', { name: /Review attempts/ }).click();
  await expect(dialog.getByText('What motivated you to choose that path?')).toBeVisible();
  await dialog.getByRole('button', { name: 'Return to Question Academy' }).click();
  await expect(dialog).toHaveCount(0);
  await page.getByRole('button', { name: /Practice Ask an open-ended question/ }).click();
  const reopened = page.getByRole('dialog', { name: /Practice: Ask an open-ended question/ });
  await expect(reopened.getByText('1 saved attempt')).toBeVisible();
});

test('Coaching Studio shows no invented baseline and routes real audio practice', async ({
  page,
}) => {
  await mockAccount(page);
  await page.goto('/#coach');
  await expect(page.getByRole('heading', { name: /Communication Coach/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Establish your baseline/ })).toBeVisible();
  await expect(page.locator('.coaching-training-hero .radial-progress')).toHaveCount(0);
  await page.getByRole('button', { name: /Begin baseline/ }).click();
  const dialog = page.getByRole('dialog', { name: /Coach Five-minute baseline/ });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText(/Without preparing a script/)).toBeVisible();
  await dialog.getByRole('button', { name: 'Record audio' }).click();
  await expect.poll(() => new URL(page.url()).hash).toBe('#voice');
});
