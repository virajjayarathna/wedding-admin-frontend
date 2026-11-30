import { test, expect } from '@playwright/test';

const ADMIN_EMAIL = 'couple@example.com';
const SUPER_ADMIN_EMAIL = 'owner@example.com';
const PASSWORD = 'password123';

test.describe('route guard (proxy.ts)', () => {
  test('an unauthenticated visitor to an admin route is redirected to /login', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login$/);
  });

  test('an unauthenticated visitor to a superadmin route is redirected to /superadmin/login', async ({ page }) => {
    await page.goto('/superadmin/admins');
    await expect(page).toHaveURL(/\/superadmin\/login$/);
  });
});

test.describe('admin login', () => {
  test('signs in with valid credentials and lands on the dashboard', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Email address').fill(ADMIN_EMAIL);
    await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
    await page.getByRole('button', { name: 'Sign In' }).click();

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByText('Test Couple', { exact: true })).toBeVisible();
  });

  test('shows an error and stays on the page for the wrong password', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Email address').fill(ADMIN_EMAIL);
    await page.getByLabel('Password', { exact: true }).fill('wrong-password');
    await page.getByRole('button', { name: 'Sign In' }).click();

    await expect(page.getByText('Password incorrect')).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('an already-authenticated admin visiting /login is bounced to the dashboard', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Email address').fill(ADMIN_EMAIL);
    await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page).toHaveURL(/\/dashboard$/);

    await page.goto('/login');
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test('can sign out, which clears the session and redirects to /login', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Email address').fill(ADMIN_EMAIL);
    await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page).toHaveURL(/\/dashboard$/);

    await page.getByRole('button', { name: 'Sign Out' }).click();
    await expect(page).toHaveURL(/\/login$/);

    // The session cookie is really gone, not just a client-side redirect.
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login$/);
  });
});

test.describe('superadmin login', () => {
  test('signs in with valid credentials and lands on the admins list', async ({ page }) => {
    await page.goto('/superadmin/login');
    await page.getByLabel('Email address').fill(SUPER_ADMIN_EMAIL);
    await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
    await page.getByRole('button', { name: 'Sign In' }).click();

    await expect(page).toHaveURL(/\/superadmin$/);

    await page.goto('/superadmin/admins');
    await expect(page.getByText('No admins found')).toBeVisible();
  });

  test('an ADMIN session cannot reach a SUPER_ADMIN route', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Email address').fill(ADMIN_EMAIL);
    await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page).toHaveURL(/\/dashboard$/);

    await page.goto('/superadmin/admins');
    await expect(page).toHaveURL(/\/superadmin\/login$/);
  });
});
