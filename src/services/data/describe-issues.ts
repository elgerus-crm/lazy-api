import type { z } from 'zod';

const NOT_BLANK_PATTERN = '/\\S/';

function toMessage(issue: z.core.$ZodIssue): string {
  if (issue.code === 'invalid_format' && issue.pattern === NOT_BLANK_PATTERN) {
    return 'must not be blank';
  }
  return issue.code === 'invalid_type' && issue.expected === 'number'
    ? 'must be a number'
    : issue.message;
}

/** One line that clients can show, such as `email: Invalid email address`. */
export function describeIssues(error: z.ZodError): string {
  return error.issues
    .map((issue) => {
      const message = toMessage(issue);
      return issue.path.length === 0 ? message : `${issue.path.join('.')}: ${message}`;
    })
    .join('; ');
}
