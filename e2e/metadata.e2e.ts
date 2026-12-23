import { expect, test } from '@playwright/test';

import { signIn } from './sign-in.ts';

// A screen that no other test uses, because all tests share one server.
test('saves the description of a screen only with "Save metadata"', async ({ page }) => {
  await signIn(page, 'administrator', '/system/view/system-view-item-control-view');
  await page.getByPlaceholder('Search').fill('project-main-name');
  await page.getByRole('button', { name: 'project-main-name' }).first().click();
  const label = page.getByRole('textbox', { name: 'Label' });
  await expect(label).toHaveValue('Name');

  await label.fill('Project title');
  await label.press('Enter');
  await expect(page.getByRole('button', { name: 'Save', exact: true })).toHaveCount(0);
  const stored = await page.request.get(
    '/api/v1/system/view/system-view-item-control-main-view/project-main-name',
  );
  expect(await stored.text()).not.toContain('Project title');

  const viewItem = page.getByRole('textbox', { name: 'View item (JSON)' });
  const reference = await viewItem.inputValue();
  await viewItem.fill('{"id":');
  await page.getByRole('button', { name: 'Save metadata' }).click();
  await expect(page.getByText('is not valid JSON')).toBeVisible();
  await viewItem.fill(reference);
  await page.getByRole('button', { name: 'Save metadata' }).click();
  await expect(page.getByText('Saved')).toBeVisible();

  await page.goto('/view/project-main-view/prj_1');
  await expect(page.getByRole('textbox', { name: 'Project title' })).toBeVisible();
});
