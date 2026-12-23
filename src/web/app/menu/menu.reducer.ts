import { createFeatureSelector, createReducer, createSelector, on } from '@ngrx/store';

import { SessionActions } from '../auth/session.actions';
import { MenuActions } from './menu.actions';
import type { MenuItem } from './menu.service';

export interface IMenuState {
  items: readonly MenuItem[];
  status: 'idle' | 'loading' | 'ready' | 'error';
}

export const MENU_FEATURE = 'menu';

export const initialMenuState: IMenuState = { items: [], status: 'idle' };

export const menuReducer = createReducer(
  initialMenuState,
  on(MenuActions.loadRequested, (state): IMenuState => ({ ...state, status: 'loading' })),
  on(MenuActions.loaded, (_state, { items }): IMenuState => ({ items, status: 'ready' })),
  on(MenuActions.loadFailed, (state): IMenuState => ({ ...state, status: 'error' })),
  on(SessionActions.signedOut, () => initialMenuState),
);

const selectMenuState = createFeatureSelector<IMenuState>(MENU_FEATURE);
export const selectMenuItems = createSelector(selectMenuState, ({ items }) => items);
export const selectMenuStatus = createSelector(selectMenuState, ({ status }) => status);
