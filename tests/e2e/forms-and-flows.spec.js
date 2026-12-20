import { test, expect } from '@playwright/test';

test.describe('Forms & Protected Flows', () => {
  test('does not auto-open auth modal on load and allows toggling modes', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('dialog', { name: /account authentication/i })).toBeHidden();

    // Open login modal via user icon
    await page.getByRole('button', { name: /log in/i }).click();
    const dialog = page.getByRole('dialog', { name: /account authentication/i });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button', { name: /continue with google/i })).toBeVisible();

    // Password visibility toggle works
    const pwInput = dialog.getByPlaceholder(/enter your password/i);
    await expect(pwInput).toHaveAttribute('type', 'password');
    await dialog.getByRole('button', { name: /show password/i }).click();
    await expect(pwInput).toHaveAttribute('type', 'text');

    // Switch to Sign Up
    await dialog.getByRole('button', { name: /sign up/i }).click();
    await expect(dialog.getByRole('heading', { name: /register/i })).toBeVisible();

    // Password mismatch validation
    await dialog.getByPlaceholder(/enter your name/i).fill('Test User');
    await dialog.getByPlaceholder(/add your email/i).fill('test@example.com');
    await dialog.getByPlaceholder(/add your password/i).fill('123456');
    await dialog.getByPlaceholder(/confirm password/i).fill('654321');
    await dialog.getByRole('button', { name: 'Register' }).click();
    await expect(dialog.getByRole('alert')).toContainText(/passwords do not match/i);

    // Switch back to Log In then Reset Password
    await dialog.getByRole('button', { name: /log in/i }).click();
    await dialog.getByRole('button', { name: /forgot your password/i }).click();
    await expect(dialog.getByRole('heading', { name: /reset password/i })).toBeVisible();

    // Close via Escape
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('validates contact form before sending', async ({ page }) => {
    await page.goto('/contacts', { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: /send message/i }).click();
    await expect(page.getByText(/name is required/i)).toBeVisible();
    await expect(page.getByText(/valid email address/i)).toBeVisible();
    await expect(page.getByText(/please enter a message/i)).toBeVisible();
  });

  test('protects /admin dashboard by redirecting unauthenticated visitors', async ({ page }) => {
    await page.goto('/admin', { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(/\/admin\/login$/);
    await expect(page.getByRole('heading', { name: /admin portal/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /sign in with google/i })).toBeVisible();
  });

  test('protects /user profile by redirecting unauthenticated visitors', async ({ page }) => {
    await page.goto('/user', { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(/\/$/);
  });
});
