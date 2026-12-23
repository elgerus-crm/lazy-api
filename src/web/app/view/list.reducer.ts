import { createReducer, on } from '@ngrx/store';

import { SessionActions } from '../auth/session.actions';
import { ListActions } from './list.actions';
import { isSameView } from './view-key';
import { getEntity } from './view-values';
import { NEW_RECORD, ViewActions } from './view.actions';
import type { IListKey, IListRequest } from './list.actions';
import type { View } from './view-api.service';
import type { IFailure } from './view-failure';

export interface IListState {
  request: IListRequest | null;
  /** The view with the loaded records. It stays while another page is loading. */
  view: View | null;
  status: 'idle' | 'loading' | 'ready' | 'error';
  failure: IFailure | null;
  /** Whether the list was just opened, so that a row has to be selected. Not true for its other pages. */
  isFresh: boolean;
  /** Ids of the selected records by the key of their list, also for lists that the user has left. */
  selections: Readonly<Record<string, string>>;
}

export const initialListState: IListState = {
  request: null,
  view: null,
  status: 'idle',
  failure: null,
  isFresh: false,
  selections: {},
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

function isSameRequest(left: IListRequest | null, right: IListRequest): boolean {
  return isSameView(left, right) && left?.offset === right.offset && left.limit === right.limit;
}

export const listReducer = createReducer(
  initialListState,
  on(ListActions.opened, (state, { request }): IListState => ({
    ...state,
    request,
    view: isSameView(state.request, request) ? state.view : null,
    status: 'loading',
    failure: null,
    isFresh: !isSameView(state.request, request) || state.view === null,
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
  on(ListActions.recordSelected, (state, { list, recordId }) => select(state, list, recordId)),
  // The open record is the selected one, if the same page has a list.
  on(ViewActions.opened, (state, { address: { area, viewId, entityId } }) =>
    select(state, { area, viewId }, entityId),
  ),
  on(SessionActions.signedOut, () => initialListState),
);
