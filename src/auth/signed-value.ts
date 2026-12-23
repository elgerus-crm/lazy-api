import { createHmac, timingSafeEqual } from 'node:crypto';

import { z } from 'zod';

const ContentSchema = z.object({ purpose: z.string(), expiresAt: z.number(), data: z.unknown() });

function createSignature(secret: string, content: string): Buffer {
  return createHmac('sha256', secret).update(content).digest();
}

/** Text for a cookie. Its content can be read by anyone, but not changed without the secret. */
export function signValue(
  secret: string,
  purpose: string,
  data: unknown,
  expiresAt: number,
): string {
  const content = Buffer.from(JSON.stringify({ purpose, expiresAt, data })).toString('base64url');
  return `${content}.${createSignature(secret, content).toString('base64url')}`;
}

/**
 * Returns the data, or undefined if the text was changed, has ended, or was made for another purpose.
 * WHY the purpose: otherwise one kind of cookie could be used as another.
 */
export function readSignedValue(
  secret: string,
  purpose: string,
  text: string | undefined,
  now: number,
): unknown {
  const [content = '', signature = '', ...rest] = (text ?? '').split('.');
  const expected = createSignature(secret, content);
  const actual = Buffer.from(signature, 'base64url');
  if (rest.length > 0 || actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return undefined;
  }
  const value = ContentSchema.parse(JSON.parse(Buffer.from(content, 'base64url').toString()));
  return value.purpose === purpose && value.expiresAt > now ? value.data : undefined;
}
