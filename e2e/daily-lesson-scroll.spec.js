import {test,expect} from '@playwright/test';
import {buildTrainingDay,normalizeProfile} from '../src/config/learningJourney.js';
import {publicTraining} from '../src/config/dailyTraining.js';
import {LEARNING_CATALOG} from '../server/learning-catalog.js';
for(const viewport of [{width:1440,height:760},{width:390,height:844}]){
 test('all ten daily words remain in one continuous scroll '+viewport.width,async({page})=>{
  await page.setViewportSize(viewport);
  await page.emulateMedia({reducedMotion:'reduce'});
  const profile=normalizeProfile({level:'B1',communication:'developing',goals:['general'],focuses:['language'],minutes:60});
  const assignment=buildTrainingDay(profile,1,LEARNING_CATALOG);
  const day={...assignment,training:publicTraining(assignment)};
  await page.route('**/api/status',r=>r.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'daily-scroll-qa',name:'QA'}}}));
  await page.route('**/api/settings',r=>r.fulfill({json:{}}));
  await page.route('**/api/recordings',r=>r.fulfill({json:[]}));
  await page.route('**/api/journey',r=>r.fulfill({json:{profile,day,canAdvance:false}}));
  await page.goto('/#daily-plan');
  const bank=page.getByRole('region',{name:'Daily vocabulary'});
  await expect(bank.locator('.daily-lesson-row')).toHaveCount(10);
  await expect(bank.getByRole('button',{name:'Next lesson cards'})).toHaveCount(0);
  await bank.locator('.daily-lesson-row').last().scrollIntoViewIfNeeded();
  await expect(bank.locator('.daily-lesson-row').last()).toBeInViewport();
  await page.getByText('Optional written practice and AI feedback',{exact:true}).click();
  await page.getByRole('button',{name:'Save practice',exact:true}).scrollIntoViewIfNeeded();
  await expect(page.getByRole('button',{name:'Save practice',exact:true})).toBeInViewport();
  await page.getByRole('button',{name:/Expressions & phrases/}).click();
  const expressions=page.getByRole('region',{name:'Daily expressions'});
  await expect(expressions.locator('.daily-lesson-row')).toHaveCount(10);
  await expect(expressions.getByRole('button',{name:'Next lesson cards'})).toHaveCount(0);
  await expressions.locator('.daily-lesson-row').last().scrollIntoViewIfNeeded();
  await expect(expressions.locator('.daily-lesson-row').last()).toBeInViewport();
  await page.getByText('Optional written practice and AI feedback',{exact:true}).click();
  await page.getByRole('button',{name:'Save practice',exact:true}).scrollIntoViewIfNeeded();
  await expect(page.getByRole('button',{name:'Save practice',exact:true})).toBeInViewport();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 });
}
