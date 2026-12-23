import { createReducer, on } from '@ngrx/store';

import { SessionActions } from '../auth/session.actions';
import { ListActions } from './list.actions';
import { isSameView } from './view-key';
import { getEntity } from './view-values';
import { NEW_RECORD, ViewActions } from './view.actions';
import type { IListKey, IListRequest, IStoredCriteria } from './list.actions';
import type { View } from './view-api.service';
import type { IFailure } from './view-failure';

export interface IListState {
  request: IListRequest | null;
  /** The view with the loaded records. It stays while another page is loading. */
  view: View | null;
  status: 'idle' | 'loading' | 'ready' | 'error';
  failure: IFailure | null;
  /** Whether the list was just opened or searched, so that a row has to be selected. Not true for its other pages. */
  isFresh: boolean;
  /** Whether the user has opened a record elsewhere, so that the list can show old values. */
  isOutdated: boolean;
  /** Ids of the selected records by the key of their list, also for lists that the user has left. */
  selections: Readonly<Record<string, string>>;
  /** Search, filters and order by the key of their list, also for lists that the user has left. */
  criteria: Readonly<Record<string, IStoredCriteria>>;
}

export const initialListState: IListState = {
  request: null,
  view: null,
  status: 'idle',
  failure: null,
  isFresh: false,
  isOutdated: false,
  selections: {},
  criteria: {},
};

export function toSelectionKey({ area, viewId, linked }: IListKey): string {
  return JSON.stringify([area, viewId, linked?.entityId, linked?.viewItemId]);
}

function select(state: IListState, list: IListKey, recordId: string): IListState {
  const key = toSelectionKey(list);
  if (recordId !== NEW_RECORD) {
    return { ...state, selections: { ...state.selections, [key]: recordId } };
  }
  const others = Object.entries(state.selections).filter(([other]) => other !== key);
  return { ...state, selections: Object.fromEntries(others) };
}

/** Whether both ask for the same records, maybe for different pages. */
function isSameSelection(left: IListRequest | null, right: IListRequest): boolean {
  return isSameView(left, right) && left?.query === right.query && left?.sort === right.sort;
}

function isSameRequest(left: IListRequest | null, right: IListRequest): boolean {
  return (
    isSameSelection(left, right) && left?.offset === right.offset && left.limit === right.limit
  );
}

export const listReducer = createReducer(
  initialListState,
  on(ListActions.opened, (state, { request }): IListState => ({
    ...state,
    request,
    view: isSameView(state.request, request) ? state.view : null,
    status: 'loading',
    failure: null,
    isOutdated: false,
    isFresh: !isSameSelection(state.request, request) || state.view === null,
  })),
  on(ListActions.loaded, (state, { request, view }): IListState =>
    isSameRequest(state.request, request)
      ? { ...state, view, status: 'ready', failure: null }
      : state,
  ),
  on(ListActions.loadFailed, (state, { request, failure }): IListState =>
    isSameRequest(state.request, request) ? { ...state, status: 'error', failure } : state,
  ),
  // The effect loads the list again, because the names in it may have changed.
  on(ViewActions.saved, (state, { address, view }): IListState => {
    if (!isSameView(state.request, address)) return state;
    const id = address.entityId === NEW_RECORD ? getEntity(view)?.id : undefined;
    const next: IListState = { ...state, status: 'loading' };
    return id === undefined ? next : select(next, address, id);
  }),
  on(ViewActions.deleted, (state, { address }): IListState => {
    const { request, view } = state;
    if (request === null || !isSameView(request, address)) return state;
    // WHY: the last page is gone if this was its only record.
    const isLast = view !== null && getEntity(view)?.uiEntityItems.length === 1;
    const offset = isLast ? Math.max(request.offset - request.limit, 0) : request.offset;
    const next: IListState = {
      ...state,
      request: { ...request, offset },
      status: 'loading',
      isFresh: true,
    };
    return select(next, address, NEW_RECORD);
  }),
  on(ListActions.criteriaChanged, (state, { list, stored }): IListState => ({
    ...state,
    criteria: { ...state.criteria, [toSelectionKey(list)]: stored },
  })),
  on(ListActions.recordSelected, (state, { list, recordId }) => select(state, list, recordId)),
  // The open record is the selected one, if the same page has a list.
  on(ViewActions.opened, (state, { address }) =>
    select(
      isSameView(state.request, address) ? state : { ...state, isOutdated: true },
      { area: address.area, viewId: address.viewId },
      address.entityId,
    ),
  ),
  on(SessionActions.signedOut, () => initialListState),
);
