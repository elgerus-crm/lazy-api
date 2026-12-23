import { inject, Injectable } from '@angular/core';

import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, EMPTY, from, map, mergeMap, of, switchMap, withLatestFrom } from 'rxjs';
import type { Observable } from 'rxjs';

import { ViewApiService } from './view-api.service';
import { toFailure } from './view-failure';
import { NEW_RECORD, ViewActions } from './view.actions';
import {
  getActionsToCheck,
  selectAddress,
  selectChangedEntity,
  selectChanges,
  selectLoadingAddress,
  selectViewState,
} from './view.selectors';
import type { View } from './view-api.service';
import type { IViewAddress } from './view.actions';

/** Requests of the open view. */
@Injectable()
export class ViewEffects {
  private readonly actions = inject(Actions);
  private readonly store = inject(Store);
  private readonly api = inject(ViewApiService);

  /** Follows the address while it is loading, so opening another view or leaving the page cancels the request. */
  readonly load = createEffect(() =>
    this.store.select(selectLoadingAddress).pipe(
      switchMap((address) =>
        address === null
          ? EMPTY
          : this.request(address).pipe(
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
            return this.api.runEvent(address, address.entityId, body).pipe(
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
          : (address.entityId === NEW_RECORD
              ? this.api.create(address, entity)
              : this.api.save(address, entity)
            ).pipe(
              map((view) => ViewActions.saved({ address, view })),
              catchError((error: unknown) =>
                of(ViewActions.saveFailed({ address, failure: toFailure(error) })),
              ),
            ),
      ),
    ),
  );

  /** WHY mergeMap: leaving the page must not hide that the record is gone. */
  readonly delete = createEffect(() =>
    this.actions.pipe(
      ofType(ViewActions.deleteRequested),
      withLatestFrom(this.store.select(selectAddress)),
      mergeMap(([, address]) =>
        address === null
          ? EMPTY
          : this.api.delete(address, address.entityId).pipe(
              map(() => ViewActions.deleted({ address })),
              catchError((error: unknown) =>
                of(ViewActions.deleteFailed({ address, failure: toFailure(error) })),
              ),
            ),
      ),
    ),
  );

  private request(address: IViewAddress): Observable<View> {
    const { entityId } = address;
    return entityId === NEW_RECORD ? this.api.loadEmpty(address) : this.api.load(address, entityId);
  }
}
