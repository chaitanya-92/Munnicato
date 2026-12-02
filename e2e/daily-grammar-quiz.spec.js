import {test,expect} from '@playwright/test';
import {buildTrainingDay,normalizeProfile} from '../src/config/learningJourney.js';
import {publicTraining} from '../src/config/dailyTraining.js';
import {gradeDailyGrammarQuiz} from '../src/config/dailyGrammarQuiz.js';
import {LEARNING_CATALOG} from '../server/learning-catalog.js';
for(const previouslyCompleted of [false,true])test('grammar gives immediate feedback without writing; previous completion: '+previouslyCompleted,async({page})=>{
 await page.setViewportSize({width:1440,height:760});await page.emulateMedia({reducedMotion:'reduce'});
 const profile=normalizeProfile({level:'B1',communication:'developing',goals:['general'],focuses:['language'],minutes:60});
 const assignment=buildTrainingDay(profile,1,LEARNING_CATALOG),day={...assignment,training:publicTraining(assignment)};
 const old={done:true,correct:true,firstCorrect:false,answer:1,attempts:2,sentence:'Did you go there?',completedAt:'2026-12-02T12:00:00Z'};
 if(previouslyCompleted)day.progress.grammar=old;
 await page.route('**/api/status',r=>r.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'grammar-qa',name:'QA'}}}));
 await page.route('**/api/settings',r=>r.fulfill({json:{}}));await page.route('**/api/recordings',r=>r.fulfill({json:[]}));
 const data=()=>({profile,day,canAdvance:false});
 await page.route('**/api/journey',r=>r.fulfill({json:data()}));
 await page.route('**/api/journey/task',r=>{const body=r.request().postDataJSON();expect(body.kind).toBe('grammar');expect(body.sentence).toBeUndefined();day.progress.grammar=gradeDailyGrammarQuiz(day.training.grammar.quiz,body.quizAnswers,day.progress.grammar,'2026-12-02T13:00:00Z');if(previouslyCompleted)expect(day.progress.grammar.completedAt).toBe(old.completedAt);return r.fulfill({json:data()});});
 await page.goto('/#daily-plan');
 await page.getByRole('button',{name:/Grammar & common mistakes/}).click();
 const bank=page.getByRole('region',{name:'Daily grammar questions'});
 await expect(bank.locator('.daily-grammar-question')).toHaveCount(5);
 await expect(page.getByRole('textbox',{name:'Your new sentence'})).toHaveCount(0);
 const quiz=day.training.grammar.quiz;
 for(let i=0;i<quiz.length;i++){const row=bank.locator('.daily-grammar-question').nth(i);await row.getByRole('button').nth(i===0?1-quiz[i].correctIndex:quiz[i].correctIndex).click();await expect(row.getByRole('status')).toContainText(i===0?'Not quite.':'Correct!');}
 await expect(bank.getByText('4 / 5 correct on first selection.',{exact:false})).toBeVisible();
 await bank.getByRole('button',{name:'Save grammar practice'}).click();
 await expect(bank.getByRole('button',{name:'Saved',exact:true})).toBeDisabled();
 await page.reload();await page.getByRole('button',{name:/Grammar & common mistakes/}).click();
 await expect(bank.getByText('4 / 5 correct on first selection.',{exact:false})).toBeVisible();
});
