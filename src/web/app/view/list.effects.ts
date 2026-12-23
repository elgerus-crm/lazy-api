import { inject, Injectable } from '@angular/core';

import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, EMPTY, map, of, switchMap, withLatestFrom } from 'rxjs';

import { SessionActions } from '../auth/session.actions';
import { ListActions } from './list.actions';
import { selectListState } from './list.selectors';
import { ViewApiService } from './view-api.service';
import { toFailure } from './view-failure';
import { ViewActions } from './view.actions';

/** Loads the records of a view. */
@Injectable()
export class ListEffects {
  private readonly actions = inject(Actions);
  private readonly store = inject(Store);
  private readonly api = inject(ViewApiService);

  /** WHY switchMap: only the last requested page is shown. */
  readonly load = createEffect(() =>
    this.actions.pipe(
      ofType(ListActions.opened, ViewActions.saved, SessionActions.signedOut),
      withLatestFrom(this.store.select(selectListState)),
      switchMap(([, { request, status }]) =>
        request === null || status !== 'loading'
          ? EMPTY
          : this.api.list(request.viewId, request.offset, request.limit).pipe(
              map((view) => ListActions.loaded({ request, view })),
              catchError((error: unknown) =>
                of(ListActions.loadFailed({ request, failure: toFailure(error) })),
              ),
            ),
      ),
    ),
  );
}
