import {test,expect} from '@playwright/test';
test('voice and video studios offer vocal capture profiles',async({page})=>{
 await page.route('**/api/status',r=>r.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'vocal-qa',name:'Vocal QA'}}}));
 await page.route('**/api/settings',r=>r.fulfill({json:{}}));await page.route('**/api/recordings',r=>r.fulfill({json:[]}));
 await page.goto('/#voice');
 await expect(page.getByRole('heading',{name:'Voice Recorder',exact:true})).toBeVisible();
 await page.getByText('Audio quality · Clear speech',{exact:true}).click();
 await page.getByRole('combobox',{name:'Recording mode',exact:true}).click();
 await page.getByRole('option',{name:'Clean vocals',exact:true}).click();
 await expect(page.getByText('Audio quality · Clean vocals',{exact:true})).toBeVisible();
 await page.goto('/#studio');await expect(page.getByRole('heading',{name:'Video Recorder',exact:true})).toBeVisible();
 await page.getByText('Audio quality · Clear speech',{exact:true}).click();
 await page.getByRole('combobox',{name:'Recording mode',exact:true}).click();await page.getByRole('option',{name:'Natural vocals',exact:true}).click();
 await expect(page.getByText('Audio quality · Natural vocals',{exact:true})).toBeVisible();
});

test('clean vocal recording exports without transcription and keeps the original',async({page})=>{
 await page.route('**/api/status',r=>r.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'vocal-record',name:'Vocal QA'}}}));
 await page.route('**/api/settings',r=>r.fulfill({json:{}}));await page.route('**/api/recordings',r=>r.fulfill({json:[]}));
 await page.addInitScript(()=>{const original=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);navigator.mediaDevices.getUserMedia=constraints=>{window.__captureConstraints=constraints;return original(constraints);};});
 await page.goto('/#voice');await page.getByText('Audio quality · Clear speech',{exact:true}).click();await page.getByRole('combobox',{name:'Recording mode',exact:true}).click();await page.getByRole('option',{name:'Clean vocals',exact:true}).click();
 await page.locator('.muni-studio-record-controls').getByRole('button',{name:'Start voice recording',exact:true}).click();
 await expect.poll(()=>page.evaluate(()=>window.__captureConstraints?.audio)).toMatchObject({noiseSuppression:true,echoCancellation:false,autoGainControl:false});
 await expect(page.locator('.muni-studio-record-controls').getByRole('button',{name:'Stop recording',exact:true})).toBeEnabled();
 await page.waitForTimeout(1300);
 await page.locator('.muni-studio-record-controls').getByRole('button',{name:/stop recording/i}).click();
 await expect(page.getByRole('button',{name:'Prepare WAV',exact:true})).toBeVisible();
 await expect(page.getByText('I agree to required transcription',{exact:true})).toHaveCount(0);
 await expect(page.getByRole('link',{name:'Download local backup'})).toBeVisible();
 await page.getByRole('button',{name:'Prepare WAV',exact:true}).click();
 await expect(page.getByRole('link',{name:'Download unpolished WAV'})).toBeVisible({timeout:15000});
});
