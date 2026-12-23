import { inject, Injectable } from '@angular/core';

import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import {
  catchError,
  debounceTime,
  EMPTY,
  filter,
  map,
  mergeMap,
  of,
  switchMap,
  withLatestFrom,
} from 'rxjs';

import { SessionActions } from '../auth/session.actions';
import { ListActions } from './list.actions';
import { selectListState, selectRows } from './list.selectors';
import { selectMissingSelections } from './page.selectors';
import { ViewApiService } from './view-api.service';
import { toFailure } from './view-failure';
import { isSameView } from './view-key';
import { ViewActions } from './view.actions';
import { selectAddress } from './view.selectors';

/** Milliseconds without another change, so that not every key sends a request. */
const SEARCH_DELAY = 300;

/** Loads the records of a view, and selects the first one when a list opens. */
@Injectable()
export class ListEffects {
  private readonly actions = inject(Actions);
  private readonly store = inject(Store);
  private readonly api = inject(ViewApiService);

  /** WHY switchMap: only the last requested page is shown. */
  readonly load = createEffect(() =>
    this.actions.pipe(
      ofType(ListActions.opened, ViewActions.saved, ViewActions.deleted, SessionActions.signedOut),
      withLatestFrom(this.store.select(selectListState)),
      switchMap(([, { request, status }]) =>
        request === null || status !== 'loading'
          ? EMPTY
          : this.api.list(request).pipe(
              map((view) => ListActions.loaded({ request, view })),
              catchError((error: unknown) =>
                of(ListActions.loadFailed({ request, failure: toFailure(error) })),
              ),
            ),
      ),
    ),
  );

  readonly search = createEffect(() =>
    this.actions.pipe(
      ofType(ListActions.criteriaChanged),
      debounceTime(SEARCH_DELAY),
      withLatestFrom(this.store.select(selectListState)),
      mergeMap(([{ list, stored }, { request }]) => {
        // The user may have left the list meanwhile. It is loaded when they come back.
        if (request === null || !isSameView(request, list)) return EMPTY;
        const { area, viewId, limit } = request;
        const { query, sort } = stored;
        if (request.query === query && request.sort === sort) return EMPTY;
        return of(ListActions.opened({ request: { area, viewId, offset: 0, limit, query, sort } }));
      }),
    ),
  );

  readonly selectFirst = createEffect(() =>
    this.actions.pipe(
      ofType(ListActions.loaded),
      withLatestFrom(
        this.store.select(selectListState),
        this.store.select(selectRows),
        this.store.select(selectAddress),
      ),
      // A record that is open in the same view, or a new one, decides which row is selected.
      filter(
        ([{ request, view }, { isFresh }, rows, address]) =>
          view.viewType === 'list' &&
          isFresh &&
          !isSameView(address, request) &&
          !rows.some(({ isSelected }) => isSelected),
      ),
      mergeMap(([{ request }, state, [first]]) =>
        first === undefined || !isSameView(state.request, request)
          ? EMPTY
          : of(
              ListActions.recordSelected({
                list: { area: request.area, viewId: request.viewId },
                recordId: first.id,
              }),
            ),
      ),
    ),
  );

  readonly selectFirstLinked = createEffect(() =>
    this.actions.pipe(
      ofType(ViewActions.loaded, ViewActions.saved),
      withLatestFrom(this.store.select(selectMissingSelections)),
      mergeMap(([, missing]) => missing.map((selection) => ListActions.recordSelected(selection))),
    ),
  );
}
