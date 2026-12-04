import {test,expect} from '@playwright/test';
import {dailyGrammar,gradeGrammar} from '../src/config/grammar.js';
test('daily grammar saves first answers, survives reload and links to daily goals',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.route('**/api/status',r=>r.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'grammar-test',name:'Grammar tester'}}}));
 await page.route('**/api/settings',r=>r.fulfill({json:{}}));
 await page.route('**/api/recordings',r=>r.fulfill({json:[]}));
 await page.route('**/api/activity',r=>r.fulfill({json:{ok:true}}));
 const goals={videos:4,questions:10,words:10,phrases:5,mouthMinutes:10,grammar:5};
 const progress={questions:[],words:[],phrases:[],mouthMinutes:0,grammarAnswers:{}};
 await page.route('**/api/daily-practice/**',r=>{
  if(r.request().method()==='PATCH'){const {kind,id,answer}=r.request().postDataJSON();expect(kind).toBe('grammar');progress.grammarAnswers[id]??=gradeGrammar(id,answer);return r.fulfill({json:{progress}});}
  return r.fulfill({json:{goals,progress}});
 });
 await page.goto('/#grammar');
 await expect(page.getByRole('heading',{name:'Grammar',exact:true})).toBeVisible();
 const first=dailyGrammar(await page.evaluate(()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}),5)[0];
 await page.getByRole('group',{name:'Choose the correct sentence'}).getByRole('button').nth(first.correctIndex).click();
 await page.getByRole('button',{name:'Check answer'}).click();
 await expect(page.getByText('Correct!',{exact:true})).toBeVisible();
 await expect(page.locator('.muni-workspace-count').filter({hasText:'exercises today'}).locator('strong')).toHaveText('1 / 5');
 await page.reload();
 await expect(page.locator('.muni-workspace-count').filter({hasText:'exercises today'}).locator('strong')).toHaveText('1 / 5');
 await page.getByRole('group',{name:'Grammar learning view'}).getByRole('button',{name:'Common mistakes'}).click();
 const category=page.getByRole('combobox',{name:'Grammar category'});
 await category.click();
 await expect(page.getByRole('listbox',{name:'Grammar category'})).toBeVisible();
 await page.getByRole('option',{name:'Articles & countability'}).click();
 await expect(category).toContainText('Articles & countability');
 await page.getByRole('searchbox',{name:'Search grammar mistakes'}).fill('university');
 await expect(page.getByRole('region',{name:'Selected lesson'}).getByText('She is a university student.',{exact:true})).toBeVisible();
 expect(await page.locator('body').evaluate(el=>el.scrollWidth<=innerWidth+1)).toBe(true);
 await page.getByRole('button',{name:'Daily goals',exact:true}).click();
 await expect(page).toHaveURL(/#daily-extras$/);
 await expect(page.locator('.daily-progress-card').filter({hasText:'Grammar'}).locator('.muni-workspace-count strong')).toHaveText('1 / 5');
});
