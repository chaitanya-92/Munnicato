import {test,expect} from '@playwright/test';
test('legacy dark preferences migrate to light on landing, settings and studio',async({page})=>{
 await page.emulateMedia({colorScheme:'dark',reducedMotion:'reduce'});
 await page.addInitScript(()=>{localStorage.setItem('munnicato-theme','munnicato');localStorage.setItem('munnicato-landing-theme','munnicato');});
 await page.route('**/api/status',route=>route.fulfill({json:{connected:false,oauthConfigured:true,user:null}}));
 await page.goto('/#welcome');
 await expect(page.locator('html')).toHaveAttribute('data-theme','munnicato-light');
 await expect(page.locator('.ml-footer .brand-mark svg')).toHaveCSS('color','rgb(255, 255, 255)');
 await page.goto('/#settings');
 await page.getByRole('button',{name:'Workspace appearance',exact:true}).click();
 await expect(page.locator('.theme-palette-preview')).toHaveCount(1);
 await expect(page.getByRole('radio',{name:'Dark theme'})).toHaveCount(0);
 await expect(page.locator('.workspace-shell')).toHaveAttribute('data-theme','munnicato-light');
 expect(await page.evaluate(()=>localStorage.getItem('munnicato-theme'))).toBe('munnicato-light');
 await page.goto('/#studio');
 await expect(page.locator('.workspace-shell')).toHaveAttribute('data-theme','munnicato-light');
});
test('vocabulary controls use thin borders with shared selected state',async({page})=>{
 await page.route('**/api/status',route=>route.fulfill({json:{connected:false,oauthConfigured:true,user:null}}));
 await page.goto('/#vocabulary');
 const group=page.getByRole('group',{name:'Pronunciation delivery'});
 await expect(group).toBeVisible();
 const clear=group.getByRole('button',{name:'Clear',exact:true});
 await clear.click();
 await expect(clear).toHaveAttribute('aria-pressed','true');
 await expect(clear).toHaveCSS('border-top-width','1px');
 await expect(group.locator('.motion-pill-active')).toHaveCount(1);
 await expect(page.getByRole('button',{name:'Explore word',exact:true}).first()).toHaveCSS('border-top-width','1px');
});
