import { expect, test } from '@playwright/test';

import { signIn } from './sign-in.ts';

test('opens a page from the menu, without sideways scrolling', async ({ page }) => {
  await signIn(page, 'user', '/view/contact-list-view');
  await page.getByRole('button', { name: 'Open the menu' }).click();
  await page.getByRole('navigation').getByText('Accounts', { exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Accounts' })).toBeVisible();
  const isWider = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  expect(isWider).toBe(false);
});
