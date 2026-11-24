import { expect, test } from '@playwright/test';

for (const width of [360,768,1024,1440]) {
  test('workflow shared panel remains padded and aligned at '+width, async ({page})=>{
    await page.setViewportSize({width,height:900});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.route('**/api/status',route=>route.fulfill({json:{connected:false,oauthConfigured:true,user:null}}));
    await page.goto('/#welcome');
    const section=page.locator('#landing-pipeline');
    const panel=section.locator('.ml-pipeline-surface');
    await expect(panel).toHaveClass(/muni-panel/);
    const rows=panel.locator('.muni-panel-row');
    await expect(rows).toHaveCount(3);
    for (const row of await rows.all()){
      const padding=await row.evaluate(el=>{const s=getComputedStyle(el);return [parseFloat(s.paddingLeft),parseFloat(s.paddingRight)]});
      expect(padding[0]).toBeGreaterThanOrEqual(16);
      expect(padding[0]).toBeCloseTo(padding[1],0);
    }
    expect(await panel.evaluate(el=>parseFloat(getComputedStyle(el).borderTopLeftRadius))).toBeGreaterThanOrEqual(12);
    const nodes=panel.locator('.ml-pipeline-node');
    await expect(nodes).toHaveCount(5);
    await nodes.last().click();
    await expect(nodes.last()).toHaveAttribute('aria-pressed','true');
    await expect(panel.locator('.ml-pipeline-detail')).toContainText('Otherwise, continue');
    const geometry=await panel.evaluate(el=>{
      const p=el.getBoundingClientRect();
      return [...el.querySelectorAll('.ml-pipeline-node,.ml-pipeline-cta')].map(node=>{const r=node.getBoundingClientRect();return {left:r.left-p.left,right:p.right-r.right}});
    });
    for (const r of geometry){expect(r.left).toBeGreaterThanOrEqual(10);expect(r.right).toBeGreaterThanOrEqual(10);}
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
    if(width>980){
      await page.getByRole('button',{name:'How it works',exact:true}).click();
      await expect.poll(async()=>section.getByRole('heading').evaluate(el=>el.getBoundingClientRect().top)).toBeGreaterThan(90);
    }
    await expect(page.locator('.ml-transform-frame')).toHaveClass(/muni-panel/);
    await expect(page.locator('.ml-parallax-widget')).toHaveClass(/muni-panel/);
  });
}
