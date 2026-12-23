import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';

export type Account = 'user' | 'administrator' | 'stranger';

/**
 * Signs in through the real endpoints. Only the visit to GitHub is left out: the test returns from
 * there with the code of an account that `src/testing/e2e-server.ts` knows.
 */
export async function signIn(page: Page, account: Account, returnTo = '/'): Promise<void> {
  const started = await page.request.get(
    `/api/v1/auth/login?returnTo=${encodeURIComponent(returnTo)}`,
    { maxRedirects: 0 },
  );
  expect(started.status()).toBe(302);
  const state = new URL(started.headers()['location'] ?? '').searchParams.get('state') ?? '';
  await page.goto(`/api/v1/auth/callback?code=${account}-code&state=${encodeURIComponent(state)}`);
}
