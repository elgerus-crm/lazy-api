import { describe, expect, it } from '@jest/globals';

import { readAuthConfig } from './auth-config.ts';

const SETTINGS = {
  GITHUB_CLIENT_ID: 'id',
  GITHUB_CLIENT_SECRET: 'top-secret',
  SESSION_SECRET: 'x'.repeat(32),
  APP_URL: 'http://localhost:4200/',
};

describe('readAuthConfig', () => {
  it('reads the settings', () => {
    expect(readAuthConfig(SETTINGS)).toEqual({
      clientId: 'id',
      clientSecret: 'top-secret',
      sessionSecret: 'x'.repeat(32),
      appOrigin: 'http://localhost:4200',
    });
  });

  it.each([
    ['GITHUB_CLIENT_ID', undefined],
    ['GITHUB_CLIENT_SECRET', ''],
    ['SESSION_SECRET', 'short-value'],
    ['APP_URL', 'localhost'],
    ['APP_URL', 'javascript:alert(1)'],
  ])('names %s when it is %j, without its value', (name, value) => {
    let message = '';
    try {
      readAuthConfig({ ...SETTINGS, [name]: value });
    } catch (error) {
      message = String(error);
    }
    expect(message.split('\n')).toHaveLength(2);
    expect(message).toContain(`- ${name} `);
    expect(message).not.toContain('short-value');
    expect(message).not.toContain('top-secret');
  });
});
