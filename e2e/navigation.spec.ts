import { expect, test } from '@playwright/test';

test('hero calls to action reach real pages', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Engineering starts here.' }),
  ).toBeVisible();
  const hero = page.getByRole('region', { name: 'Engineering starts here.' });

  await hero.getByRole('link', { name: /explore tools/i }).click();
  await expect(page).toHaveURL(/\/calculators$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Calculators' })).toBeVisible();

  await page.goBack();
  await hero.getByRole('link', { name: /get started/i }).click();
  // Local-mode build (no Supabase): "Get started" goes straight into the workspace.
  await expect(page.getByRole('heading', { level: 1, name: 'Welcome to MechLab' })).toBeVisible();
});

test('skip link moves keyboard focus to the main content', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to main content' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.locator('main#main')).toBeFocused();
});

test('landing section anchors scroll to their sections', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await page
    .getByRole('navigation', { name: 'Sections' })
    .first()
    .getByRole('link', { name: 'Challenges' })
    .click();
  await expect(page).toHaveURL(/#challenges$/);
  await expect(page.getByRole('heading', { name: 'Check your understanding' })).toBeInViewport();
});

test('unknown pages render a helpful 404 inside the workspace', async ({ page }) => {
  await page.goto('/no-such-page');
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
  await page.getByRole('link', { name: 'Go to dashboard' }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
});

test('global search opens with the keyboard and navigates', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.keyboard.press('/');
  const input = page.getByRole('combobox', { name: 'Search MechLab' });
  await expect(input).toBeFocused();
  await input.fill('incline');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/simulations\/inclined-plane$/);
});

test('launch respects prefers-reduced-motion (final state, no animation)', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce', colorScheme: 'dark' });
  const page = await context.newPage();
  await page.goto('/');
  const instrument = page.getByRole('region', { name: 'Live projectile motion instrument' });
  await instrument.getByRole('button', { name: 'Launch' }).click();
  // Flight time for the defaults (18 m/s, 52°, 1.5 m, Earth) is 2.99 s; shown immediately.
  await expect(instrument.getByText('t = 2.99 s')).toBeVisible({ timeout: 300 });
  await context.close();
});
