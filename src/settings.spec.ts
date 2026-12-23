import { describe, expect, it } from '@jest/globals';

import { readTrustedProxies } from './settings.ts';

describe('readTrustedProxies', () => {
  it('trusts no proxy if nothing is set', () => {
    expect(readTrustedProxies({})).toBe(0);
    expect(readTrustedProxies({ TRUSTED_PROXIES: '1' })).toBe(1);
  });

  it.each(['-1', '1.5', 'true'])('refuses "%s"', (TRUSTED_PROXIES) => {
    expect(() => readTrustedProxies({ TRUSTED_PROXIES })).toThrow('TRUSTED_PROXIES must be');
  });
});
