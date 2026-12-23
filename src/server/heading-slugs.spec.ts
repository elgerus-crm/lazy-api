import { describe, expect, it } from '@jest/globals';
import { Lexer } from 'marked';

import { createSlugger, toPlainText } from './heading-slugs.ts';

describe('createSlugger', () => {
  it.each([
    ['Set up the sign-in', 'set-up-the-sign-in'],
    ['Backend & Rules (src/)', 'backend--rules-src'],
    ['1. Año_nuevo', '1-año_nuevo'],
  ])('follows the rules of GitHub for "%s"', (heading, slug) => {
    expect(createSlugger()(heading)).toBe(slug);
  });

  it('numbers repeated headings, also if a number is already in use', () => {
    const slug = createSlugger();
    expect(['API', 'API-1', 'API', 'API'].map(slug)).toEqual(['api', 'api-1', 'api-2', 'api-3']);
  });
});

it('toPlainText leaves out the formatting', () => {
  expect(toPlainText(Lexer.lexInline('Use `npm` *and* [**this**](a.md)'))).toBe('Use npm and this');
});
