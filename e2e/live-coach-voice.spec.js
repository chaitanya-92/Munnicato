import {test,expect} from '@playwright/test';

test('hands-free coach captures a turn, transcribes it and listens again',async({page})=>{
  await page.addInitScript(()=>{
    Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
      getVoices:()=>[],cancel:()=>{},speak:utterance=>{setTimeout(()=>utterance.onstart?.(),0);setTimeout(()=>utterance.onend?.(),50);}
    }});
    // Inject predictable analyser levels; still record the browser's fake mic.
    const start=new WeakMap();
    const original=AnalyserNode.prototype.getFloatTimeDomainData;
    AnalyserNode.prototype.getFloatTimeDomainData=function(buffer){
      if(!start.has(this))start.set(this,performance.now());
      original.call(this,buffer);
      buffer.fill(performance.now()-start.get(this)<550?.06:0);
    };
  });
  await page.route('**/api/status',route=>route.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'coach-voice-qa',name:'Coach QA',email:'qa@example.invalid'}}}));
  await page.route('**/api/settings',route=>route.fulfill({json:{enabled:false}}));
  await page.route('**/api/recordings',route=>route.fulfill({json:[]}));
  await page.route('https://cdn.jsdelivr.net/**',route=>route.abort());
  let clips=0;
  await page.route('**/api/live-coach/transcribe',route=>{clips++;return route.fulfill({json:{text:'I practised English today.'}});});
  await page.route('**/api/live-coach/turn',route=>route.fulfill({json:{reply:'What did you practise?',correction:'',expression:''}}));
  await page.route('**/api/live-coach/providers',route=>route.fulfill({json:{gemini:false,groq:true}}));
  await page.route('**/api/live-coach/learning',route=>route.fulfill({json:{brief:null,memoryEnabled:false,mistakes:[]}}));
  await page.route('**/api/live-coach/session',route=>route.fulfill({json:{analyzed:false,corrections:[]}}));
  await page.goto('/#live-coach');
  await expect(page.getByRole('checkbox',{name:/Hands-free conversation/})).toBeChecked();
  await page.getByRole('button',{name:'Start practice'}).click();
  await expect(page.getByText('I practised English today.',{exact:true})).toBeVisible({timeout:20000});
  await expect(page.getByText('What did you practise?',{exact:true})).toBeVisible();
  await expect(page.getByRole('button',{name:'Finish speaking'})).toBeVisible();
  expect(clips).toBe(1);
  await page.getByRole('button',{name:'End',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Session review'})).toBeVisible();
});
