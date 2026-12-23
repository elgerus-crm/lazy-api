import { describe, expect, it } from '@jest/globals';

import { readLocalPort } from './local-mongo.ts';

describe('readLocalPort', () => {
  it.each([
    [undefined, 27017],
    ['', 27017],
    ['mongodb://localhost', 27017],
    ['mongodb://127.0.0.1:27018/lazy', 27018],
  ])('reads the port of %s', (address, port) => {
    expect(readLocalPort(address)).toBe(port);
  });

  it.each(['mongodb://user:secret@example.com', 'mongodb+srv://localhost', 'secret'])(
    'refuses %s without repeating it',
    (address) => {
      expect(() => readLocalPort(address)).toThrow('is not an address on this computer');
      expect(() => readLocalPort(address)).not.toThrow('secret');
    },
  );
});
