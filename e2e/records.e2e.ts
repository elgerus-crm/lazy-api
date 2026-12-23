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

test('searches, filters and sorts a list, and keeps this when the user comes back', async ({
  page,
}) => {
  await signIn(page, 'user', '/view/contact-list-view');
  const rows = page.locator('tbody tr');
  await expect(rows.nth(1)).toBeVisible();
  const total = await rows.count();

  await page.getByRole('searchbox', { name: 'Search' }).fill('acme');
  await expect(rows).not.toHaveCount(total);
  await expect(rows.first()).toContainText('Acme');

  await page.getByRole('button', { name: 'Clear' }).click();
  await expect(rows).toHaveCount(total);
  const names = page.locator('tbody th');
  const getNames = async (): Promise<string[]> =>
    (await names.allTextContents()).map((name) => name.trim());
  await page.getByRole('button', { name: 'Name', exact: true }).click();
  await expect.poll(getNames).toEqual((await getNames()).toSorted((a, b) => a.localeCompare(b)));
  const ascending = await getNames();
  await page.getByRole('button', { name: 'Name', exact: true }).click();
  await expect.poll(getNames).toEqual(ascending.toReversed());

  await page.getByRole('button', { name: 'Filters' }).click();
  await page.getByLabel('Filter by Name').fill('no such name');
  await expect(page.getByText('No records match.')).toBeVisible();
  await page.getByLabel('Filter by Name').fill(ascending[0] ?? '');
  await expect(rows).toHaveCount(1);

  const menu = page.getByRole('navigation');
  await menu.getByText('Accounts', { exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Accounts' })).toBeVisible();
  await menu.getByText('Contacts', { exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Contacts' })).toBeVisible();
  await expect(rows).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Filters (1)' })).toBeVisible();
});

test('deletes a record after a question, and returns to its list', async ({ page }) => {
  await signIn(page, 'user', '/view/account-list-view');
  const rows = page.locator('tbody tr');
  await expect(rows.nth(1)).toBeVisible();
  const total = await rows.count();
  const name = ((await page.locator('tbody th').last().textContent()) ?? '').trim();
  await page.getByRole('button', { name }).click();
  await page.getByRole('heading', { level: 1, name }).waitFor();

  page.once('dialog', (dialog) => void dialog.accept());
  await page.getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Accounts' })).toBeVisible();
  await expect(rows).toHaveCount(total - 1);
  await expect(page.getByRole('button', { name })).toHaveCount(0);
});

test('finds one of many choices, and saves it', async ({ page }) => {
  await signIn(page, 'user', '/view/support-case-main-view');
  for (let number = 100; number < 160; number += 1) {
    const values = {
      name: `Spare part ${number}`,
      sku: `SP-${number}`,
      productType: 'goods',
      status: 'active',
      unit: 'piece',
    };
    const uiAttributes = Object.entries(values).map(([id, value]) => ({ id, value }));
    const created = await page.request.post('/api/v1/view/product-main-view', {
      data: { uiEntityItems: [{ uiAttributes }] },
    });
    expect(created.status(), await created.text()).toBe(201);
  }
  await page.reload();

  await page.getByLabel('Product').first().click();
  const search = page.getByRole('combobox', { name: 'Search Product' });
  await expect(search).toBeFocused();
  await search.fill('part 157');
  await expect(page.getByRole('option')).toHaveText(['Spare part 157']);
  await search.press('Enter');
  await expect(search).toHaveCount(0);
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Saved', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Product').first()).toHaveValue('Spare part 157');
});

test('adds, links and unlinks records on the page of another one', async ({ page }) => {
  await signIn(page, 'user', '/view/account-view/acc_67892');
  await page.getByRole('button', { name: 'Add to Contacts' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'New record' })).toBeVisible();
  await page.getByLabel('Name').first().fill('Robin Linked');
  await page.getByLabel('Email').first().fill('robin@example.com');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Robin Linked' })).toBeVisible();

  await page.goto('/view/account-view/acc_67892');
  await expect(page.getByRole('button', { name: 'Robin Linked' })).toBeVisible();

  const addresses = page.locator('app-ui-list').filter({ hasText: 'Addresses' });
  const unlink = addresses.getByRole('button', { name: /^Unlink / });
  const total = await unlink.count();
  await addresses.getByRole('button', { name: 'Link to' }).click();
  const option = addresses.getByRole('option').first();
  const name = ((await option.textContent()) ?? '').trim();
  await option.click();
  await expect(unlink).toHaveCount(total + 1);
  await addresses.getByRole('button', { name: `Unlink ${name}` }).click();
  await expect(unlink).toHaveCount(total);
});
