import { expect, test } from '@playwright/test';

import { signIn } from './sign-in.ts';

test('opens a record from the menu and the list, changes it and keeps the change', async ({
  page,
}) => {
  await signIn(page, 'user');
  await page.getByRole('navigation').getByText('Accounts', { exact: true }).click();
  await page.getByRole('button', { name: 'Acme Corporation' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Acme Corporation' })).toBeVisible();

  await page.getByLabel('Email').first().fill('changed@example.com');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Saved', { exact: true })).toBeVisible();

  await page.reload();
  await expect(page.getByLabel('Email').first()).toHaveValue('changed@example.com');
});

test('marks the empty required fields of a new record, and does not save it', async ({ page }) => {
  await signIn(page, 'user', '/view/account-view/new');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('is required').first()).toBeVisible();
  await expect(page.getByText('Correct the marked fields.')).toBeVisible();
  await expect(page).toHaveURL(/\/new$/);
});
