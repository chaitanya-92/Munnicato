import {test,expect} from '@playwright/test';
test('telephone library supports filtering, lesson navigation and persisted practice',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('munnicato-motion-intensity','0'));
 await page.route('**/api/status',r=>r.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'telephone-test',name:'QA',email:'qa@example.invalid'}}}));
 await page.route('**/api/settings',r=>r.fulfill({json:{enabled:false}}));
 await page.route('**/api/recordings',r=>r.fulfill({json:[]}));
 let saved={};
 await page.route('**/api/journey/academy/telephone',async r=>{
  if(r.request().method()==='POST'){const body=r.request().postDataJSON();saved[body.id]={done:true,lessonId:body.id,reflection:body.reflection};return r.fulfill({json:{result:saved[body.id]}});}
  return r.fulfill({json:{profile:{level:'B1'},progress:saved}});
 });
 await page.setViewportSize({width:1440,height:760});
 await page.goto('/#telephonic-conversations');
 await expect(page.getByRole('heading',{name:'Telephonic Conversations',exact:true})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Answer a friend'})).toBeVisible();
 await expect(page.getByRole('combobox',{name:'Difficulty'})).toContainText('Intermediate');
 const rows=page.locator('.lesson-browser-rows > button');
 await expect(rows).toHaveCount(60);
 const geometry=await rows.evaluateAll(nodes=>nodes.slice(0,20).map(n=>({top:n.getBoundingClientRect().top,bottom:n.getBoundingClientRect().bottom,client:n.clientHeight,scroll:n.scrollHeight})));
 for(let i=0;i<geometry.length;i++){expect(geometry[i].scroll).toBeLessThanOrEqual(geometry[i].client+2);if(i)expect(geometry[i].top).toBeGreaterThanOrEqual(geometry[i-1].bottom);}
 await expect(page.locator('.telephone-opening .journey-actions button')).toHaveCount(1);
 await page.getByRole('button',{name:'Next lesson'}).click();
 await expect(page.getByRole('heading',{name:'Introduce yourself to a neighbour'})).toBeVisible();
 await page.getByText('Common mistake and correction',{exact:true}).click();
 await expect(page.locator('.telephone-lesson details').getByText('Myself Riya.',{exact:false})).toBeVisible();
 await page.getByRole('textbox',{name:'Write or say your own reply to the second response'}).fill('I wanted to ask about the water supply.');
 await page.getByRole('button',{name:'Mark practised'}).click();
 await expect(page.getByRole('button',{name:'Practised',exact:true})).toBeDisabled();
 await page.reload();
 await expect(page.getByRole('heading',{name:'Telephonic Conversations',exact:true})).toBeVisible();
 await expect(page.getByText('practised',{exact:true})).toBeVisible();
 await page.getByRole('searchbox',{name:'Search telephone lessons'}).fill('billing');
 await expect(page.getByRole('heading',{name:'Report a billing mistake'})).toBeVisible();
});
