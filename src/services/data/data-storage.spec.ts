import { describe, expect, it } from '@jest/globals';

import { readStorageSettings } from './data-storage.ts';

describe('readStorageSettings', () => {
  it('uses the JSON files if nothing else is set', () => {
    expect(readStorageSettings({})).toEqual({ DATA_SOURCE: 'json' });
    expect(readStorageSettings({ DATA_SOURCE: '' })).toEqual({ DATA_SOURCE: 'json' });
  });

  it('reads the address of a database', () => {
    const MONGODB_URL = 'mongodb://localhost:27017';
    expect(readStorageSettings({ DATA_SOURCE: 'mongodb', MONGODB_URL })).toEqual({
      DATA_SOURCE: 'mongodb',
      MONGODB_URL,
      MONGODB_DATABASE: 'lazy_api',
    });
  });

  it.each([
    [{ DATA_SOURCE: 'secret-value' }, 'DATA_SOURCE must be json or mongodb'],
    [{ DATA_SOURCE: 'mongodb' }, 'MONGODB_URL must be'],
    [{ DATA_SOURCE: 'mongodb', MONGODB_URL: 'http://secret-value' }, 'MONGODB_URL must be'],
    [
      { DATA_SOURCE: 'mongodb', MONGODB_URL: 'mongodb://a', MONGODB_DATABASE: 'secret-value/$' },
      'MONGODB_DATABASE may have',
    ],
  ])('names what is wrong in %j, but not its value', (environment, message) => {
    expect(() => readStorageSettings(environment)).toThrow(message);
    expect(() => readStorageSettings(environment)).not.toThrow('secret-value');
  });
});
