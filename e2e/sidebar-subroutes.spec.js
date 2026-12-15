import {test,expect} from '@playwright/test';
test('search opens a nested learning module and preserves it across reload',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 await page.route('**/api/status',r=>r.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'nav-test',name:'Tester'}}}));
 await page.route('**/api/settings',r=>r.fulfill({json:{}}));await page.route('**/api/activity',r=>r.fulfill({json:{ok:true}}));await page.route('**/api/recordings',r=>r.fulfill({json:[]}));
 await page.route('**/api/daily-practice/**',r=>r.fulfill({json:{goals:{phrases:5},progress:{phrases:[],words:[]}}}));
 await page.goto('/#vocabulary');
 const nav=page.getByRole('navigation',{name:'Main navigation'});
 await page.getByRole('searchbox',{name:'Search navigation'}).fill('exactly');
 await nav.getByRole('button',{name:'All expressions',exact:true}).click();
 await expect(page).toHaveURL(/#conversation-library$/);
 await page.getByRole('combobox',{name:'Expression section'}).click();
 await page.getByRole('option',{name:'Quick responses',exact:true}).click();
 await expect(page).toHaveURL(/#conversation-responses$/);
 await expect(page.getByRole('combobox',{name:'Expression section'})).toContainText('Quick responses');
 await page.reload();await expect(page.getByRole('combobox',{name:'Expression section'})).toContainText('Quick responses');
 await page.getByRole('group',{name:'Conversation Toolkit view'}).getByRole('button',{name:'Response practice',exact:true}).click();
 await expect(page).toHaveURL(/#conversation-quiz$/);
 await page.goBack();await expect(page.getByRole('combobox',{name:'Expression section'})).toContainText('Quick responses');
});

test('sidebar rows keep one animated surface and module navigation resets only content scroll',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 await page.route('**/api/status',r=>r.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'nav-visual-test',name:'Tester'}}}));
 await page.route('**/api/settings',r=>r.fulfill({json:{}}));await page.route('**/api/activity',r=>r.fulfill({json:{ok:true}}));await page.route('**/api/recordings',r=>r.fulfill({json:[]}));
 await page.route('**/api/daily-practice/**',r=>r.fulfill({json:{goals:{phrases:5,words:10},progress:{phrases:[],words:[]}}}));
 await page.goto('/#conversation-alternatives');
 const sidebar=page.locator('#desktop-workspace-navigation');
 const nav=sidebar.getByRole('navigation',{name:'Main navigation'});
 const active=nav.locator('[aria-current="page"]');
 await expect(active).toHaveCount(1);
 await expect(active.locator('.motion-pill-active')).toHaveCount(1);
 await expect(active).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
 const row=nav.getByRole('button',{name:'Video Recorder',exact:true});
 await row.hover();
 await expect(nav.locator(':scope > .sidebar-moving-hover')).toHaveCount(1);
 await expect(nav.locator(':scope > .sidebar-moving-hover')).toHaveCSS('opacity','1');
 const hover=nav.locator(':scope > .sidebar-moving-hover');
 const first=await hover.boundingBox();
 await nav.getByRole('button',{name:'Communication Coach',exact:true}).hover();
 await expect.poll(async()=>Math.abs((await hover.boundingBox()).y-first.y)).toBeGreaterThan(15);
 await expect(nav.locator('.motion-pill-hover')).toHaveCount(1);
 await expect(row).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
 await expect(row.locator('..')).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
 await expect(nav.locator('.menu')).toHaveCount(0);
 await page.evaluate(()=>{window.scrollTo(0,450);document.getElementById('home').scrollTop=450;});
 await page.getByRole('group',{name:'Conversation Toolkit view'}).getByRole('button',{name:'Full expression library',exact:true}).click();
 await expect(page).toHaveURL(/#conversation-library$/);
 await expect.poll(()=>page.evaluate(()=>({window:window.scrollY,main:document.getElementById('home').scrollTop}))).toEqual({window:0,main:0});
 await expect(nav.locator('[aria-current="page"]')).toHaveCount(1);
});

test('main groups remain visible and only nested modules expand or collapse',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 await page.route('**/api/status',r=>r.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'nav-groups-test',name:'Tester'}}}));
 await page.route('**/api/settings',r=>r.fulfill({json:{}}));await page.route('**/api/activity',r=>r.fulfill({json:{ok:true}}));await page.route('**/api/recordings',r=>r.fulfill({json:[]}));
 await page.route('**/api/daily-practice/**',r=>r.fulfill({json:{goals:{words:10,phrases:5},progress:{words:[],phrases:[]}}}));
 await page.goto('/#word-combinations');
 const nav=page.locator('#desktop-workspace-navigation').getByRole('navigation',{name:'Main navigation'});
 await expect(nav.getByRole('heading',{level:2})).toHaveText([
  'My training','Games & practice','CET preparation','Recording studio','Language skills',
  'Voice & delivery','Communication skills','Personal development','Your activity','Account'
 ]);
 await expect(nav.getByRole('button',{name:'Daily Practice',exact:true})).toBeVisible();
 await expect(nav.getByRole('button',{name:'Word Combinations',exact:true})).toBeVisible();
 await nav.getByRole('heading',{name:'Language skills',exact:true}).click();
 await expect(nav.getByRole('button',{name:'Vocabulary',exact:true})).toBeVisible();
 await nav.getByRole('button',{name:'Expand Conversation Toolkit',exact:true}).click();
 await expect(nav.getByRole('button',{name:'All expressions',exact:true})).toBeVisible();
 await expect(nav.getByRole('button',{name:'Word Combinations',exact:true})).toHaveCount(0);
 await expect(nav.getByRole('button',{name:'Vocabulary',exact:true})).toHaveAttribute('aria-current','page');
 await nav.getByRole('button',{name:'All expressions',exact:true}).click();
 await expect(page).toHaveURL(/#conversation-library$/);
 await expect(nav.getByRole('button',{name:'Collapse Conversation Toolkit',exact:true})).toHaveAttribute('aria-expanded','true');
 await expect(nav.getByRole('button',{name:'All expressions',exact:true})).toHaveAttribute('aria-current','page');
});

test('workspace navigation shares one surface color on route changes',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 await page.route('**/api/status',r=>r.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'chrome-test',name:'Tester'}}}));
 await page.route('**/api/settings',r=>r.fulfill({json:{}}));await page.route('**/api/activity',r=>r.fulfill({json:{ok:true}}));await page.route('**/api/recordings',r=>r.fulfill({json:[]}));
 await page.route('**/api/daily-practice/**',r=>r.fulfill({json:{goals:{words:10,phrases:5},progress:{words:[],phrases:[]}}}));
 await page.goto('/#pronunciation');
 const sidebar=page.locator('#desktop-workspace-navigation');
 const navbar=page.locator('.workspace-topbar');
 await expect(navbar).toBeVisible();
 const color=await navbar.evaluate(el=>getComputedStyle(el).backgroundColor);
 await expect(sidebar).toHaveCSS('background-color',color);
 await expect(sidebar.locator('.sidebar-header')).toHaveCSS('background-color',color);
 await sidebar.getByRole('button',{name:'Vocabulary',exact:true}).click();
 await expect(page).toHaveURL(/#vocabulary$/);
 await expect(navbar).toHaveCSS('background-color',color);
 await expect(sidebar).toHaveCSS('background-color',color);
});
