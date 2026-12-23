import { describe, expect, it } from '@jest/globals';

import { readSignedValue, signValue } from './signed-value.ts';

const text = signValue('secret', 'session', { userId: '1' }, 100);

describe('readSignedValue', () => {
  it('returns what was signed', () => {
    expect(readSignedValue('secret', 'session', text, 99)).toEqual({ userId: '1' });
  });

  const [content = '', signature = ''] = text.split('.');
  const otherContent = signValue('other', 'session', { userId: '2' }, 100).split('.')[0] ?? '';
  it.each([
    ['another secret', 'other', 'session', text, 99],
    ['another purpose', 'secret', 'sign-in', text, 99],
    ['a value that has ended', 'secret', 'session', text, 100],
    ['changed content', 'secret', 'session', `${otherContent}.${signature}`, 99],
    ['a missing signature', 'secret', 'session', content, 99],
    ['an empty signature', 'secret', 'session', `${content}.`, 99],
    ['an additional part', 'secret', 'session', `${text}.x`, 99],
    ['empty text', 'secret', 'session', '', 99],
    ['no text', 'secret', 'session', undefined, 99],
  ])('rejects %s', (_case, secret, purpose, value, now) => {
    expect(readSignedValue(secret, purpose, value, now)).toBeUndefined();
  });
});
