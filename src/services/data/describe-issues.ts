import type { z } from 'zod';

const NOT_BLANK_PATTERN = '/\\S/';

/** One line that clients can show, such as `email: Invalid email address`. */
export function describeIssues(error: z.ZodError): string {
  return error.issues
    .map((issue) => {
      const isBlank = issue.code === 'invalid_format' && issue.pattern === NOT_BLANK_PATTERN;
      const message = isBlank ? 'must not be blank' : issue.message;
      return issue.path.length === 0 ? message : `${issue.path.join('.')}: ${message}`;
    })
    .join('; ');
}
