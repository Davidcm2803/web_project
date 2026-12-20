import { test, expect } from '@playwright/test';

test.describe('Navigation & SPA Routing', () => {
  test('navigates between main pages and handles internal route reloads', async ({ page }) => {
    const pageErrors = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: /welcome\s*san jose/i })).toBeVisible();

    // Navigate via navbar
    await page.getByRole('link', { name: 'Destinations', exact: true }).click();
    await expect(page).toHaveURL(/\/destinations$/);
    await expect(page.getByRole('heading', { name: /popular destinations/i })).toBeVisible();

    // Reload internal route (SPA rewrite check)
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: /popular destinations/i })).toBeVisible();

    await page.getByRole('link', { name: 'Tours', exact: true }).click();
    await expect(page).toHaveURL(/\/tours$/);
    await expect(page.getByRole('heading', { name: /popular tours/i })).toBeVisible();
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.getByLabel(/filter by category/i)).toBeVisible();

    await page.getByRole('link', { name: 'Contact', exact: true }).click();
    await expect(page).toHaveURL(/\/contacts$/);
    await expect(page.getByRole('heading', { name: /contact us/i })).toBeVisible();
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: /write us/i })).toBeVisible();

    // Footer Admin Portal link
    await page.getByRole('link', { name: /admin portal/i }).click();
    await expect(page).toHaveURL(/\/admin\/login$/);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: /admin portal/i })).toBeVisible();

    // Unknown route renders 404 page
    await page.goto('/this-route-does-not-exist', { waitUntil: 'domcontentloaded' });
    await expect(page.getByText('404')).toBeVisible();
    await expect(page.getByRole('link', { name: /back to home/i })).toBeVisible();

    // Legacy HTML URL redirects cleanly
    await page.goto('/Views/contacts.html', { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(/\/contacts$/);

    expect(pageErrors).toEqual([]);
  });

  test('operates mobile hamburger menu and closes after navigation', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const hamburger = page.getByRole('button', { name: /open navigation menu/i });
    await expect(hamburger).toBeVisible();
    await hamburger.click();

    const nav = page.getByRole('navigation', { name: /main navigation/i });
    await expect(nav).toHaveClass(/is-open/);

    await page.getByRole('link', { name: 'Tours', exact: true }).click();
    await expect(page).toHaveURL(/\/tours$/);
    await expect(nav).not.toHaveClass(/is-open/);
  });

  test('submits search from navbar to search results page', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: /open search/i }).click();
    await page.getByLabel(/search tours/i).fill('Museo');
    await page.getByLabel(/search tours/i).press('Enter');

    await expect(page).toHaveURL(/\/search\?searchQuery=Museo/);
    await expect(page.getByRole('heading', { name: /search results for: museo/i })).toBeVisible();
  });
});
