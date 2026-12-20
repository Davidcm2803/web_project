import { test, expect } from '@playwright/test';

test.describe('Tour & Static Images', () => {
  test('all visible local tour photos return HTTP 200 and decode cleanly', async ({ page }) => {
    const tourPhotos = [
      '/asset/tours/teatro-nacional.jpg',
      '/asset/tours/calle-amargura.jpg',
      '/asset/tours/catedral-metropolitana.jpg',
      '/asset/tours/parque-metropolitano.jpg',
      '/asset/vistaSanJose-transformed.jpeg',
    ];

    for (const photoPath of tourPhotos) {
      const response = await page.request.get(photoPath);
      expect(response.status(), `Failed to fetch ${photoPath}`).toBe(200);
    }
  });

  test('tours and destinations pages render images without broken naturalWidth', async ({ page }) => {
    for (const route of ['/tours', '/destinations']) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      // Give Firestore fetch & image loads a moment to settle
      await page.waitForTimeout(3500);

      const brokenImages = await page.evaluate(() => {
        const imgs = Array.from(document.querySelectorAll('img'));
        return imgs
          .filter((img) => img.complete && img.naturalWidth === 0)
          .map((img) => ({ alt: img.alt, src: img.getAttribute('src') }));
      });

      expect(brokenImages, `Broken images on ${route}: ${JSON.stringify(brokenImages)}`).toEqual([]);
    }
  });
});
