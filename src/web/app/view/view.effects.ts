import { inject, Injectable } from '@angular/core';

import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import {
  catchError,
  debounceTime,
  EMPTY,
  filter,
  from,
  map,
  mergeMap,
  of,
  switchMap,
  withLatestFrom,
} from 'rxjs';
import type { Observable } from 'rxjs';

import { SEARCH_DELAY } from './list.actions';
import { toSelectionKey } from './list.reducer';
import { selectListState } from './list.selectors';
import { LINKED_LIMIT, ViewApiService } from './view-api.service';
import { toFailure } from './view-failure';
import { NEW_RECORD, ViewActions } from './view.actions';
import { isSameAddress } from './view.reducer';
import {
  getActionsToCheck,
  selectAddress,
  selectSavedEntity,
  selectChanges,
  selectLoadingAddress,
  selectViewState,
} from './view.selectors';
import type { View, ViewEntity } from './view-api.service';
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
      withLatestFrom(
        this.store.select(selectAddress),
        this.store.select(selectSavedEntity),
        this.store.select(selectViewState),
      ),
      mergeMap(([, address, entity, { view }]) =>
        address === null || entity === undefined
          ? EMPTY
          : this.saveEntity(address, entity, view?.isMetadata === true).pipe(
              map((view) => ViewActions.saved({ address, view })),
              catchError((error: unknown) =>
                of(ViewActions.saveFailed({ address, failure: toFailure(error) })),
              ),
            ),
      ),
    ),
  );

  /** Saving can move the record to another place in its list. */
  readonly findNeighbours = createEffect(() =>
    this.actions.pipe(
      ofType(ViewActions.loaded, ViewActions.saved),
      withLatestFrom(this.store.select(selectViewState), this.store.select(selectListState)),
      // An answer can also belong to a page that the user has left.
      filter(([{ view }, state]) => state.view === view),
      switchMap(([{ view }, { address, list }, { criteria }]) => {
        if (address === null || address.entityId === NEW_RECORD) return EMPTY;
        if (list === null || view.viewType !== 'main') return EMPTY;
        return this.api.findNeighbours(list, address.entityId, criteria[toSelectionKey(list)]).pipe(
          map((neighbours) => ViewActions.neighboursFound({ address, neighbours })),
          // Without an answer, the buttons stay disabled.
          catchError(() => EMPTY),
        );
      }),
    ),
  );

  readonly searchChoices = createEffect(() =>
    this.actions.pipe(
      ofType(ViewActions.choicesSearched),
      debounceTime(SEARCH_DELAY),
      withLatestFrom(this.store.select(selectAddress)),
      switchMap(([{ source, id, query }, address]) => {
        if (address === null) return EMPTY;
        const request = { source, id, query };
        const found =
          source === 'field'
            ? this.api.searchChoices(address, id, query)
            : this.api.searchLinkCandidates({ ...address, viewItemId: id }, query);
        return found.pipe(
          map((choices) => ViewActions.choicesFound({ address, request, found: choices })),
          catchError(() => of(ViewActions.choicesFailed({ address, request }))),
        );
      }),
    ),
  );

  readonly loadLinked = createEffect(() =>
    this.actions.pipe(
      ofType(ViewActions.linkedPageRequested),
      withLatestFrom(this.store.select(selectAddress)),
      mergeMap(([{ viewItemId, offset }, address]) =>
        address === null
          ? EMPTY
          : this.api.listLinked({ ...address, viewItemId }, offset, LINKED_LIMIT).pipe(
              map((entity) =>
                ViewActions.linkedPageLoaded({ address, viewItemId, offset, entity }),
              ),
              catchError((error: unknown) =>
                of(ViewActions.linkFailed({ address, failure: toFailure(error) })),
              ),
            ),
      ),
    ),
  );

  readonly changeLink = createEffect(() =>
    this.actions.pipe(
      ofType(ViewActions.linkRequested),
      withLatestFrom(this.store.select(selectAddress)),
      mergeMap(([{ change }, address]) => {
        if (address === null) return EMPTY;
        const list = { ...address, viewItemId: change.viewItemId };
        const answer =
          change.kind === 'link'
            ? this.api.link(list, change.recordId)
            : this.api.unlink(list, change.recordId);
        return answer.pipe(
          map(() => ViewActions.linkChanged({ address, change })),
          catchError((error: unknown) =>
            of(ViewActions.linkFailed({ address, failure: toFailure(error) })),
          ),
        );
      }),
    ),
  );

  /** WHY only the list: loading the whole record again would lose what the user typed in its form. */
  readonly reloadLinked = createEffect(() =>
    this.actions.pipe(
      ofType(ViewActions.linkChanged),
      withLatestFrom(this.store.select(selectViewState)),
      mergeMap(([{ address, change }, state]) => {
        if (!isSameAddress(state.address, address)) return EMPTY;
        const { viewItemId, kind } = change;
        const { offset = 0, entity } = state.linked[viewItemId] ?? {};
        // The last page is gone if this was its only record.
        const isLast = kind === 'unlink' && entity?.uiEntityItems.length === 1;
        const next = isLast ? Math.max(offset - LINKED_LIMIT, 0) : offset;
        return of(ViewActions.linkedPageRequested({ viewItemId, offset: next }));
      }),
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

  private saveEntity(
    address: IViewAddress,
    entity: ViewEntity,
    isMetadata: boolean,
  ): Observable<View> {
    const isNew = address.entityId === NEW_RECORD;
    if (isMetadata) return this.api.saveMetadata(address, entity, isNew);
    return isNew ? this.api.create(address, entity) : this.api.save(address, entity);
  }

  private request(address: IViewAddress): Observable<View> {
    const { entityId, parent } = address;
    return entityId === NEW_RECORD
      ? this.api.loadEmpty(address, parent)
      : this.api.load(address, entityId);
  }
}
