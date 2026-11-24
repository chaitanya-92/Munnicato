import { test, expect } from '@playwright/test';
async function size(nav) {
  return nav.evaluate(el=>{const r=el.getBoundingClientRect();return {width:r.width,center:r.left+r.width/2,height:r.height,viewport:document.documentElement.clientWidth};});
}
async function scroll(page,y) { await page.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),y); }
for (const width of [1024,1440]) {
  test('navbar contracts symmetrically and restores width at '+width,async({page})=>{
    await page.setViewportSize({width,height:900});
    await page.goto('/#welcome');
    const header=page.locator('.ml-floating-header'),nav=header.locator('.ml-header-inner');
    await expect(nav).toBeVisible();
    await expect(header).not.toHaveClass(/is-compact/);
    const initial=await size(nav);
    await scroll(page,30);
    await expect(header).toHaveClass(/is-compact/);
    await expect.poll(async()=> (await size(nav)).width).toBeLessThan(initial.width-30);
    await expect.poll(async()=> (await size(nav)).height).toBeCloseTo(58,0);
    const compact=await size(nav);
    expect(Math.abs(compact.center-compact.viewport/2)).toBeLessThan(2);
    await scroll(page,16);
    await expect(header).toHaveClass(/is-compact/);
    await scroll(page,0);
    await expect(header).not.toHaveClass(/is-compact/);
    await expect.poll(async()=> (await size(nav)).width).toBeCloseTo(initial.width,0);
  });
}
for (const width of [320,360,768]) {
  test('mobile navbar fits viewport and keeps stable width at '+width,async({page})=>{
    await page.setViewportSize({width,height:800});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto('/#welcome');
    const header=page.locator('.ml-floating-header'),nav=header.locator('.ml-header-inner');
    await expect(nav).toBeVisible();
    const initial=await size(nav);
    await scroll(page,32);
    await expect(header).toHaveClass(/is-compact/);
    const compact=await size(nav);
    expect(compact.width).toBeCloseTo(initial.width,0);
    expect(compact.width).toBeLessThan(width);
    const logo=await nav.locator('.ml-brand').boundingBox(), menu=await nav.locator('.ml-mobile-menu-toggle').boundingBox(), cta=await nav.locator('.ml-header-cta').boundingBox();
    expect(logo.x+logo.width).toBeLessThanOrEqual(menu.x+1);
    expect(menu.x+menu.width).toBeLessThanOrEqual(cta.x+1);
    await nav.getByRole('button',{name:'Open navigation menu'}).click();
    await expect(nav.getByRole('navigation',{name:'Mobile website navigation'})).toBeVisible();
    await expect(nav.getByRole('button',{name:/Dark appearance|Light appearance/})).toHaveCount(0);
  });
}
