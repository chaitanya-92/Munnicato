import { test, expect } from '@playwright/test';

for (const viewport of [{width:1525,height:760},{width:1280,height:720},{width:390,height:844}]) {
  test('Live Coach controls and conversation are accessible at '+viewport.width+'x'+viewport.height,async({page})=>{
    await page.setViewportSize(viewport);
    await page.route('**/api/status',route=>route.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'coach-ui-qa',name:'Coach QA',email:'qa@example.invalid'}}}));
    await page.route('**/api/settings',route=>route.fulfill({json:{enabled:false}}));
    await page.route('**/api/recordings',route=>route.fulfill({json:[]}));
    await page.route('https://cdn.jsdelivr.net/**',route=>route.abort());
    await page.route('**/api/live-coach/turn',route=>route.fulfill({json:{reply:'What made it interesting?',correction:'Try using a complete sentence.',expression:'What stood out was...'}}));
    await page.route('**/api/live-coach/providers',route=>route.fulfill({json:{gemini:false,groq:true}}));
  await page.route('**/api/live-coach/learning',route=>route.fulfill({json:{brief:null,memoryEnabled:false,mistakes:[]}}));
  await page.route('**/api/live-coach/session',route=>route.fulfill({json:{analyzed:false,corrections:[]}}));
  await page.goto('/#live-coach');
    await expect(page.getByRole('heading',{name:'Live AI Coach',exact:true})).toBeVisible();
    const start=page.getByRole('button',{name:'Start practice'});
    const input=page.getByRole('textbox',{name:'Type your response'});
    if(viewport.width>=1000){
      await expect(page.locator('.sidebar-desktop .sidebar-nav-item').first()).toHaveAttribute('aria-label','Live AI Coach');
      await expect(start).toBeInViewport({ratio:1});
      await expect(input).toBeInViewport({ratio:1});
    }
    const coach=page.getByRole('combobox',{name:'Coach',exact:true});
    const practice=page.getByRole('combobox',{name:'Practice',exact:true});
    const level=page.getByRole('combobox',{name:'Level',exact:true});
    await coach.click();
    await page.getByRole('option',{name:/Priya/}).click();
    await expect(coach).toContainText('Priya');
    const pack=page.getByRole('combobox',{name:'Scenario pack',exact:true});
    await pack.click();
    await page.getByRole('option',{name:'Corporate & career',exact:true}).click();
    await expect(practice).toContainText('Job interview');
    await level.click();
    await page.getByRole('option',{name:'Advanced',exact:true}).click();
    await expect(level).toContainText('Advanced');
    await page.getByRole('checkbox',{name:/Hands-free conversation/}).uncheck();
    await start.click();
    await expect(coach).toBeDisabled();
    await expect(practice).toBeDisabled();
    await expect(pack).toBeDisabled();
    await expect(level).toBeDisabled();
    await input.fill('I enjoyed my day.');
    await page.getByRole('button',{name:'Send response'}).click();
    await expect(page.getByText('What made it interesting?')).toBeVisible();
    await expect(page.getByText('Try using a complete sentence.')).toBeVisible();
    await page.getByRole('button',{name:'End',exact:true}).click();
    await expect(page.getByRole('heading',{name:'Session review'})).toBeVisible();
    await expect(coach).toBeEnabled();
    await page.getByRole('heading',{name:'Session review'}).scrollIntoViewIfNeeded();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(2);
  });
}
