import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';

import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, exhaustMap, map, of, switchMap } from 'rxjs';

import { SessionActions } from './session.actions';
import { SessionService } from './session.service';

/** Requests for the signed-in user. */
@Injectable()
export class SessionEffects {
  private readonly actions = inject(Actions);
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);

  /** Without a user nothing is shown; the interceptor opens the sign-in page if necessary. */
  readonly load = createEffect(() =>
    this.actions.pipe(
      ofType(SessionActions.loadRequested),
      switchMap(() =>
        this.session.getUser().pipe(
          map((user) => SessionActions.loaded({ user })),
          catchError(() => of(SessionActions.loadFailed())),
        ),
      ),
    ),
  );

  readonly signOut = createEffect(() =>
    this.actions.pipe(
      ofType(SessionActions.signOutRequested),
      exhaustMap(() =>
        this.session.signOut().pipe(
          map(() => SessionActions.signedOut()),
          catchError(() => of(SessionActions.signOutFailed())),
        ),
      ),
    ),
  );

  readonly openSignInPage = createEffect(
    () =>
      this.actions.pipe(
        ofType(SessionActions.signedOut),
        switchMap(() => this.router.navigate(['/sign-in'])),
      ),
    { dispatch: false },
  );
}
