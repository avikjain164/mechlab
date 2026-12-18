import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/** Automated WCAG 2.1 A/AA scan of representative pages (manual checks still apply). */
const ROUTES = [
  '/',
  '/dashboard',
  '/calculators',
  '/calculators/gear-ratio',
  '/simulations',
  '/simulations/spring',
  '/learn',
  '/learn/heat-and-temperature',
  '/learn/torque-and-rotational-motion',
  '/search?q=gear',
  '/challenges',
  '/challenges/collision-forces',
  '/profile',
  '/settings',
  '/saved',
  '/leaderboard',
  '/login',
];

for (const route of ROUTES) {
  test(`no detectable WCAG A/AA violations on ${route}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(route);
    await expect(page.locator('h1').first()).toBeVisible();
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    const summary = results.violations.map(
      (v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
    );
    expect(summary).toEqual([]);
  });
}
