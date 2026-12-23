import { createFeatureSelector, createReducer, createSelector, on } from '@ngrx/store';

import { LayoutActions } from './layout.actions';

/** How much space there is around everything. `styles.css` has the values for each. */
export type Density = 'compact' | 'roomy';

export interface ILayoutState {
  density: Density;
}

export const LAYOUT_FEATURE = 'layout';

const initialLayoutState: ILayoutState = { density: 'compact' };

export const layoutReducer = createReducer(
  initialLayoutState,
  on(
    LayoutActions.densityRestored,
    LayoutActions.densityChosen,
    (state, { density }): ILayoutState => ({ ...state, density }),
  ),
);

const selectLayoutState = createFeatureSelector<ILayoutState>(LAYOUT_FEATURE);
export const selectDensity = createSelector(selectLayoutState, ({ density }) => density);
