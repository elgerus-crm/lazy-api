import { createFeatureSelector, createReducer, createSelector, on } from '@ngrx/store';

import { SessionActions } from './session.actions';
import type { User } from './session.service';

export interface ISessionState {
  /** Null until the user is known. */
  user: User | null;
  hasSignOutFailed: boolean;
}

export const SESSION_FEATURE = 'session';

export const initialSessionState: ISessionState = { user: null, hasSignOutFailed: false };

export const sessionReducer = createReducer(
  initialSessionState,
  on(SessionActions.loaded, (state, { user }) => ({ ...state, user })),
  on(SessionActions.loadFailed, (state) => ({ ...state, user: null })),
  on(SessionActions.loadRequested, SessionActions.signOutRequested, (state) => ({
    ...state,
    hasSignOutFailed: false,
  })),
  on(SessionActions.signOutFailed, (state) => ({ ...state, hasSignOutFailed: true })),
  on(SessionActions.signedOut, () => initialSessionState),
);

const selectSessionState = createFeatureSelector<ISessionState>(SESSION_FEATURE);
export const selectUser = createSelector(selectSessionState, ({ user }) => user);
export const selectHasSignOutFailed = createSelector(
  selectSessionState,
  ({ hasSignOutFailed }) => hasSignOutFailed,
);
