import { test, expect } from '@playwright/test';

function luminance(rgb) {
  const v=rgb.match(/[\d.]+/g).slice(0,3).map(Number).map(n=>n/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);
  return .2126*v[0]+.7152*v[1]+.0722*v[2];
}
async function readable(locator) {
  const {foreground,background}=await locator.evaluate(el=>{
    const foreground=getComputedStyle(el).color;
    let node=el,background;
    while(node){
      const style=getComputedStyle(node);
      if(style.backgroundColor!=='rgba(0, 0, 0, 0)'&&style.backgroundColor!=='transparent'){background=style.backgroundColor;break;}
      node=node.parentElement;
    }
    return {foreground,background:background||'rgb(255, 255, 255)'};
  });
  const a=luminance(foreground),b=luminance(background);
  expect((Math.max(a,b)+.05)/(Math.min(a,b)+.05)).toBeGreaterThanOrEqual(4.5);
}
for(const width of [390,1440]){
  test('landing skill cards and labels stay readable at '+width,async({page})=>{
    await page.setViewportSize({width,height:900});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto('/#welcome');
    const pills=page.locator('.ml-parallax-pill');
    await expect(pills).toHaveCount(6);
    await pills.first().scrollIntoViewIfNeeded();
    for(let i=0;i<6;i++){
      const pill=pills.nth(i);
      await readable(pill);
      await pill.click();
      await expect(pill).toHaveAttribute('aria-pressed','true');
      await readable(pill);
    }
    await readable(page.locator('.ml-parallax-heading span').first());
    const featureCards=page.locator('.ml-native-card');
    await expect(featureCards).toHaveCount(17);
    await readable(featureCards.first().locator(':scope > strong'));
    await readable(featureCards.first().locator('.ml-native-description'));
    await readable(page.locator('.muni-wave-head strong'));
    await readable(page.locator('.muni-demo-label').first());
    await expect(page.locator('.ml-feature-row').first()).toHaveCSS('border-top-color','rgb(220, 229, 220)');
  });
}
