import { test, expect } from '@playwright/test';
for (const width of [390,1440]) {
  test('public landing uses light palette independently of saved dark workspace at '+width, async ({ page }) => {
    await page.setViewportSize({width,height:844});
    await page.emulateMedia({colorScheme:'dark',reducedMotion:'reduce'});
    await page.addInitScript(()=>localStorage.setItem('munnicato-theme','munnicato'));
    await page.goto('/#welcome');
    await expect(page.locator('.landing-shell')).toHaveAttribute('data-theme','munnicato-light');
    const landing=page.getByTestId('landing-page');
    await expect(landing).toHaveCSS('color-scheme','light');
    await expect(landing).toHaveCSS('background-color','rgb(243, 246, 240)');
    await expect(page.locator('#landing-main-title')).toHaveCSS('color','rgb(27, 47, 40)');
    await expect(page.locator('.ml-faq-item').first()).toHaveCSS('background-color','rgb(255, 255, 255)');
    expect(await page.evaluate(()=>localStorage.getItem('munnicato-theme'))).toBe('munnicato-light');
  });
}
