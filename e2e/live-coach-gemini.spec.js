import {test,expect} from '@playwright/test';

test('Gemini Live opens a constrained native audio session and plays a streamed reply',async({page})=>{
  await page.route('**/api/status',r=>r.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'gemini-qa',name:'Coach QA',email:'qa@example.invalid'}}}));
  await page.route('**/api/settings',r=>r.fulfill({json:{enabled:false}}));
  await page.route('**/api/recordings',r=>r.fulfill({json:[]}));
  await page.route('https://cdn.jsdelivr.net/**',r=>r.abort());
  await page.route('**/api/live-coach/providers',r=>r.fulfill({json:{gemini:true,groq:true}}));
  await page.route('**/api/live-coach/gemini-token',r=>r.fulfill({json:{token:'test-ephemeral-token',setup:{model:'models/gemini-4-live',generationConfig:{responseModalities:['AUDIO']}}}}));
  let setupSeen=false,receivedAudio=false;
  await page.routeWebSocket('wss://generativelanguage.googleapis.com/**',ws=>{
    ws.onMessage(raw=>{
      const message=JSON.parse(String(raw));
      if(message.setup){setupSeen=true;ws.send(JSON.stringify({setupComplete:{}}));}
      if(message.realtimeInput?.audio&&!receivedAudio){
        receivedAudio=true;
        const audio=Buffer.alloc(4800).toString('base64');
        ws.send(JSON.stringify({serverContent:{inputTranscription:{text:'Hello coach.'}}}));
        ws.send(JSON.stringify({serverContent:{outputTranscription:{text:'Welcome to your practice.'},modelTurn:{parts:[{inlineData:{mimeType:'audio/pcm;rate=24000',data:audio}}]}}}));
        ws.send(JSON.stringify({serverContent:{turnComplete:true}}));
      }
    });
  });
  await page.route('**/api/live-coach/learning',route=>route.fulfill({json:{brief:null,memoryEnabled:false,mistakes:[]}}));
  await page.route('**/api/live-coach/session',route=>route.fulfill({json:{analyzed:false,corrections:[]}}));
  await page.goto('/#live-coach');
  await expect(page.getByRole('combobox',{name:'AI engine'})).toContainText('Gemini Live · native voice');
  await page.getByRole('button',{name:'Start practice'}).click();
  await page.getByRole('button',{name:'Record audio call'}).click();
  await expect(page.getByText('Hello coach.',{exact:true})).toBeVisible({timeout:15000});
  await expect(page.getByText('Welcome to your practice.',{exact:true})).toBeVisible();
  expect(setupSeen).toBe(true);expect(receivedAudio).toBe(true);
  await page.getByRole('button',{name:'Mute microphone'}).click();
  await expect(page.getByRole('button',{name:'Unmute microphone'})).toBeVisible();
  await page.getByRole('button',{name:'End',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Session review'})).toBeVisible();
  await expect(page.getByRole('button',{name:'Save call to Google Drive'})).toBeVisible();
  await expect(page.getByRole('link',{name:'Download copy'})).toBeVisible();
});
