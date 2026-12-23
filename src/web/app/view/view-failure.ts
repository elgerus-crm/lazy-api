import { HttpErrorResponse } from '@angular/common/http';

import type { IProblem } from '@api/model/metadata/general/problem.ts';

import { isSignedOut } from '../auth/sign-in.interceptor';

/** Why a request failed. WHY not the error itself: the store holds only plain data. */
export interface IFailure {
  message: string;
  /** Each problem with its field, if the data was wrong. */
  errors: readonly IProblem[];
  isSignedOut: boolean;
}

export function toFailure(error: unknown): IFailure {
  if (isSignedOut(error)) {
    return { message: 'Your session has ended.', errors: [], isSignedOut: true };
  }
  const body = (error instanceof HttpErrorResponse ? error.error : null) as {
    message?: unknown;
    errors?: IProblem[];
  } | null;
  return {
    message:
      typeof body?.message === 'string'
        ? body.message
        : 'The server cannot be reached. Try again later.',
    errors: Array.isArray(body?.errors) ? body.errors : [],
    isSignedOut: false,
  };
}
