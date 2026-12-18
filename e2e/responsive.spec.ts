import { expect, test, type Page } from '@playwright/test';

/** Master §6 QA widths. */
const WIDTHS = [375, 768, 1024, 1440];
const ROUTES = [
  '/',
  '/dashboard',
  '/calculators',
  '/calculators/projectile-motion',
  '/simulations',
  '/simulations/inclined-plane',
  '/learn',
  '/learn/newtons-laws-of-motion',
  '/learn/fluid-flow-and-bernoulli',
  '/search?q=energy',
  '/challenges',
  '/challenges/incline-friction',
  '/saved',
  '/profile',
  '/settings',
  '/leaderboard',
  '/register',
  '/login',
  '/missing-page',
];

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  return errors;
}

for (const width of WIDTHS) {
  test(`no horizontal overflow or console errors at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const errors = collectErrors(page);
    for (const route of ROUTES) {
      await page.goto(route);
      await expect(page.locator('h1').first()).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, `horizontal overflow on ${route} at ${width}px`).toBeLessThanOrEqual(0);
    }
    expect(errors).toEqual([]);
  });
}
