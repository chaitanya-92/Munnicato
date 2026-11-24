import { test, expect } from '@playwright/test';

test('camera-off setup uses a light surface with existing camera action', async ({ page }) => {
  await page.route('**/api/status', route => route.fulfill({json:{connected:false,oauthConfigured:true,user:null}}));
  await page.goto('/#studio');
  const preview=page.locator('.studio-preview');
  await expect(preview).toHaveClass(/is-camera-off/);
  await expect(preview).toHaveCSS('color','rgb(27, 47, 40)');
  await expect(page.getByRole('button',{name:'Enable camera',exact:true})).toBeEnabled();
  await expect(page.getByRole('button',{name:'Start recording',exact:true})).toBeDisabled();
});

test('sound filters use a single moving selection and transparent button borders', async ({ page }) => {
  await page.goto('/#pronunciation');
  const group=page.getByRole('group',{name:'Sound groups'});
  const vowels=group.getByRole('button',{name:'Vowels',exact:true});
  await vowels.click();
  await expect(vowels).toHaveAttribute('aria-pressed','true');
  await expect(vowels).toHaveCSS('border-top-width','1px');
  await expect(vowels).toHaveCSS('border-top-color','rgba(0, 0, 0, 0)');
  await expect(group.locator('.motion-pill-active')).toHaveCount(1);
});

test('profile trigger and menu avatar are circular, menu actions remain available', async ({page})=>{
  await page.route('**/api/status', route=>route.fulfill({json:{connected:true,oauthConfigured:true,user:{name:'Test User',email:'test@example.com'}}}));
  await page.goto('/#settings');
  const trigger=page.getByRole('button',{name:'Open profile'});
  await expect(trigger).toHaveCSS('border-top-left-radius','50%');
  await expect(trigger.locator('.profile-avatar')).toHaveCSS('border-top-left-radius','50%');
  await trigger.click();
  const menu=page.getByRole('menu',{name:'Profile'});
  await expect(menu).toBeVisible();
  await expect(menu.getByRole('menuitem',{name:'Workspace appearance'})).toBeVisible();
  await expect(menu.getByRole('menuitem',{name:'Sign out'})).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toHaveCount(0);
});
