import { createReducer, on } from '@ngrx/store';

import { SessionActions } from '../auth/session.actions';
import { ListActions } from './list.actions';
import { isSameView } from './view-key';
import { ViewActions } from './view.actions';
import type { IListRequest } from './list.actions';
import type { View } from './view-api.service';
import type { IFailure } from './view-failure';

export interface IListState {
  request: IListRequest | null;
  /** The view with the loaded records. It stays while another page is loading. */
  view: View | null;
  status: 'idle' | 'loading' | 'ready' | 'error';
  failure: IFailure | null;
}

export const initialListState: IListState = {
  request: null,
  view: null,
  status: 'idle',
  failure: null,
};

function isSameRequest(left: IListRequest | null, right: IListRequest): boolean {
  return isSameView(left, right) && left?.offset === right.offset && left.limit === right.limit;
}

export const listReducer = createReducer(
  initialListState,
  on(ListActions.opened, (state, { request }): IListState => ({
    request,
    view: isSameView(state.request, request) ? state.view : null,
    status: 'loading',
    failure: null,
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
  on(ViewActions.saved, (state, { address }): IListState =>
    isSameView(state.request, address) ? { ...state, status: 'loading' } : state,
  ),
  on(SessionActions.signedOut, () => initialListState),
);
