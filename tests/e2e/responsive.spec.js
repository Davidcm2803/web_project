import { test, expect } from '@playwright/test';

const VIEWPORTS = [
  { name: 'mobile-portrait', width: 375, height: 667 },
  { name: 'mobile-landscape', width: 667, height: 375 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1280, height: 800 },
];

const ROUTES = ['/', '/destinations', '/tours', '/contacts', '/payment', '/admin/login'];

test.describe('Responsive Layout (No Horizontal Overflow)', () => {
  for (const vp of VIEWPORTS) {
    test(`no horizontal overflow at ${vp.name} (${vp.width}x${vp.height})`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      for (const route of ROUTES) {
        await page.goto(route, { waitUntil: 'domcontentloaded' });
        await page.waitForLoadState('domcontentloaded');

        const overflow = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        }));

        expect(
          overflow.scrollWidth,
          `Horizontal overflow on ${route} at ${vp.width}x${vp.height}: scrollWidth=${overflow.scrollWidth} > innerWidth=${overflow.innerWidth}`
        ).toBeLessThanOrEqual(overflow.innerWidth + 1);
      }
    });
  }
});
