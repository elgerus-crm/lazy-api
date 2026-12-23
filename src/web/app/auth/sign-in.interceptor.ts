import { HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import type { HttpInterceptorFn } from '@angular/common/http';

const SIGN_IN_PATH = '/sign-in';

export function isSignedOut(error: unknown): boolean {
  return error instanceof HttpErrorResponse && error.status === 401;
}

/**
 * Opens the sign-in page when data cannot be loaded without a session. A failed save stays on its page,
 * so that the user does not lose what they typed.
 */
export const signInInterceptor: HttpInterceptorFn = (request, next) => {
  const router = inject(Router);
  return next(request).pipe(
    tap({
      error: (error: unknown) => {
        if (request.method !== 'GET' || !isSignedOut(error)) return;
        if (router.url.startsWith(SIGN_IN_PATH)) return;
        void router.navigate([SIGN_IN_PATH], { queryParams: { returnTo: router.url } });
      },
    }),
  );
};
