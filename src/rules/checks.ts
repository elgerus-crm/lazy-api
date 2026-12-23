import type { IProblem } from '@api/model/metadata/general/problem.ts';

/**
 * Checks that the date of `field` is not before the start. A missing date is no problem here, because
 * `openapi.yaml` says which dates are required.
 */
export function checkNotBefore(
  field: string,
  date: string | undefined,
  start: string | undefined,
  startLabel: string,
): IProblem[] {
  // Dates such as 2026-04-07 have the same order as their text.
  return date !== undefined && start !== undefined && date < start
    ? [{ field, message: `cannot be before the ${startLabel}` }]
    : [];
}
