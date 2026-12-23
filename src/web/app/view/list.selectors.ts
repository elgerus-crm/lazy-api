import { createFeatureSelector, createSelector } from '@ngrx/store';

import { getEntity, getVisibleControls, toCellText } from './view-values';
import type { IListRow } from '../ui/ui.types';
import type { IListState } from './list.reducer';

export const LIST_FEATURE = 'list';

export const selectListState = createFeatureSelector<IListState>(LIST_FEATURE);

export const selectRows = createSelector(selectListState, ({ view }): IListRow[] => {
  if (view === null) return [];
  const lists = Object.values(view.viewItems).filter(({ itemType }) => itemType === 'list');
  return (getEntity(view)?.uiEntityItems ?? []).map(({ id, name, uiAttributes }) => {
    const attributes = new Map(uiAttributes.map((attribute) => [attribute.id, attribute]));
    const cells = lists.map((item): [string, string[]] => [
      item.id,
      getVisibleControls(item).map((control) => toCellText(attributes.get(control.attributeName))),
    ]);
    return { id, name, cells: Object.fromEntries(cells) };
  });
});

export const selectTotal = createSelector(selectListState, ({ view }) =>
  view === null ? 0 : (getEntity(view)?.total ?? 0),
);
