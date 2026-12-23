import type { z } from 'zod';

import type { IProblem } from '@api/model/metadata/general/problem.ts';

const NOT_BLANK_PATTERN = '/\\S/';

function toMessage(issue: z.core.$ZodIssue): string {
  if (issue.code === 'invalid_format' && issue.pattern === NOT_BLANK_PATTERN) {
    return 'must not be blank';
  }
  if (issue.code !== 'invalid_type') return issue.message;
  if (issue.message.endsWith('received undefined')) return 'is required';
  return issue.expected === 'number' ? 'must be a number' : issue.message;
}

export function toProblems(error: z.ZodError): IProblem[] {
  return error.issues.map((issue) => ({
    ...(issue.path.length === 0 ? {} : { field: issue.path.join('.') }),
    message: toMessage(issue),
  }));
}
