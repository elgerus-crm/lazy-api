import { expect, test } from '@playwright/test';

import { signIn } from './sign-in.ts';

test('asks for a sign-in, and returns to the page afterwards', async ({ page }) => {
  await page.goto('/view/contact-list-view');
  await expect(page).toHaveURL(/\/sign-in/);
  await expect(page.getByText('Sign in to lazy-api')).toBeVisible();

  await signIn(page, 'user', '/view/contact-list-view');
  await expect(page).toHaveURL(/\/view\/contact-list-view/);
  await expect(page.getByRole('heading', { level: 1, name: 'Contacts' })).toBeVisible();
});

test('refuses an account that is not on the list', async ({ page }) => {
  await signIn(page, 'stranger');
  await expect(page).toHaveURL(/\/sign-in\?error=not_allowed/);
  await expect(page.getByRole('alert')).toContainText('may not use the application');
});

test('shows system pages to administrators only', async ({ page, browser }) => {
  await signIn(page, 'administrator', '/system/view/system-role-view');
  await expect(page.getByRole('heading', { level: 1, name: 'Roles' })).toBeVisible();
  await expect(page.getByRole('row', { name: /Administrator/ })).toBeVisible();

  const context = await browser.newContext();
  const userPage = await context.newPage();
  await signIn(userPage, 'user', '/system/view/system-role-view');
  await expect(userPage.getByText('Only administrators may do this')).toBeVisible();
  await expect(userPage.getByRole('row', { name: /Administrator/ })).toHaveCount(0);
  await expect(userPage.getByRole('navigation').getByText('Roles', { exact: true })).toHaveCount(0);
  const answer = await userPage.request.get('/api/v1/system/view/system-role-view/records');
  expect(answer.status()).toBe(403);
  await context.close();
});

test('signs out', async ({ page }) => {
  await signIn(page, 'user');
  await page.getByRole('button', { name: /User menu/ }).click();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/sign-in/);
  expect((await page.request.get('/api/v1/menu')).status()).toBe(401);
});
