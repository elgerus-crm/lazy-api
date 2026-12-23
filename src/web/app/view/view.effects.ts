import { inject, Injectable } from '@angular/core';

import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, EMPTY, from, map, mergeMap, of, switchMap, withLatestFrom } from 'rxjs';

import { ViewApiService } from './view-api.service';
import { toFailure } from './view-failure';
import { ViewActions } from './view.actions';
import {
  getActionsToCheck,
  selectAddress,
  selectChangedEntity,
  selectChanges,
  selectViewState,
} from './view.selectors';

/** Requests of the open view. */
@Injectable()
export class ViewEffects {
  private readonly actions = inject(Actions);
  private readonly store = inject(Store);
  private readonly api = inject(ViewApiService);

  /** Follows the open address, so opening another view or leaving the page cancels the request. */
  readonly load = createEffect(() =>
    this.store.select(selectAddress).pipe(
      switchMap((address) =>
        address === null
          ? EMPTY
          : this.api.load(address.viewId, address.entityId).pipe(
              map((view) => ViewActions.loaded({ address, view })),
              catchError((error: unknown) =>
                of(ViewActions.loadFailed({ address, failure: toFailure(error) })),
              ),
            ),
      ),
    ),
  );

  /** Saving checks everything again, so a check that fails is not reported. */
  readonly checkRules = createEffect(() =>
    this.actions.pipe(
      ofType(ViewActions.controlUsed),
      withLatestFrom(this.store.select(selectViewState), this.store.select(selectChanges)),
      mergeMap(([{ action }, state, attributes]) => {
        const { address, values } = state;
        if (address === null) return EMPTY;
        return from(getActionsToCheck(state, action)).pipe(
          mergeMap((checked) => {
            const { viewItemId, controlId, event } = checked;
            const body = { viewItemId, controlId, event, attributes };
            return this.api.runEvent(address.viewId, address.entityId, body).pipe(
              map(({ errors }) =>
                ViewActions.rulesChecked({ action: checked, values, problems: errors }),
              ),
              catchError(() => EMPTY),
            );
          }),
        );
      }),
    ),
  );

  /** WHY mergeMap: leaving the page must not cancel a save. The facade prevents a second one. */
  readonly save = createEffect(() =>
    this.actions.pipe(
      ofType(ViewActions.saveRequested),
      withLatestFrom(this.store.select(selectAddress), this.store.select(selectChangedEntity)),
      mergeMap(([, address, entity]) =>
        address === null || entity === undefined
          ? EMPTY
          : this.api.save(address.viewId, entity).pipe(
              map((view) => ViewActions.saved({ address, view })),
              catchError((error: unknown) =>
                of(ViewActions.saveFailed({ address, failure: toFailure(error) })),
              ),
            ),
      ),
    ),
  );
}
