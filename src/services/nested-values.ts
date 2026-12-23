import type { Result } from '@api/model/metadata/general/result.ts';

/** The server adds these values itself, so nobody has to see or type them. */
function withoutFixedValues(key: string, value: unknown): unknown {
  const isEmpty = typeof value === 'object' && value !== null && Object.keys(value).length === 0;
  return key === 'entityType' || (key === 'attributes' && isEmpty) ? undefined : value;
}

/** A list or an object as text that a person can edit. */
export function toJsonText(value: unknown): string {
  return value === undefined ? '' : JSON.stringify(value, withoutFixedValues, 2);
}

/** Text without a value removes the list or the object. */
export function fromJsonText(text: string): Result<unknown, string> {
  if (text.trim() === '') return { isOk: true, data: undefined };
  try {
    return { isOk: true, data: JSON.parse(text) as unknown };
  } catch {
    return { isOk: false, error: 'is not valid JSON' };
  }
}

/** What a list shows of a nested value: the name of `{ id, name }`. */
export function toNameText(value: unknown): string {
  return typeof value === 'object' &&
    value !== null &&
    'name' in value &&
    typeof value.name === 'string'
    ? value.name
    : '';
}
