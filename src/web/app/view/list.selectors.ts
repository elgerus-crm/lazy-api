import { createFeatureSelector, createSelector } from '@ngrx/store';

import { getEntity, getVisibleControls, toCellText } from './view-values';
import type { IListRow } from '../ui/ui.types';
import { toSelectionKey } from './list.reducer';
import type { IListState } from './list.reducer';
import type { ViewEntity } from './view-api.service';
import type { ViewItem } from './view-values';

export const LIST_FEATURE = 'list';

export const selectListState = createFeatureSelector<IListState>(LIST_FEATURE);

/** The records of an entity with their texts for each of the given lists. */
export function toRows(
  entity: ViewEntity | undefined,
  lists: readonly ViewItem[],
  selectedId: string | undefined,
): IListRow[] {
  return (entity?.uiEntityItems ?? []).map(({ id, name, uiAttributes }) => {
    const attributes = new Map(uiAttributes.map((attribute) => [attribute.id, attribute]));
    const cells = lists.map((item): [string, string[]] => [
      item.id,
      getVisibleControls(item).map((control) => toCellText(attributes.get(control.attributeName))),
    ]);
    return { id, name, isSelected: id === selectedId, cells: Object.fromEntries(cells) };
  });
}

export const selectRows = createSelector(
  selectListState,
  ({ view, request, selections }): IListRow[] => {
    if (view === null || request === null) return [];
    const lists = Object.values(view.viewItems).filter(
      ({ itemType, objectItem }) => itemType === 'list' && objectItem === undefined,
    );
    const { area, viewId } = request;
    return toRows(getEntity(view), lists, selections[toSelectionKey({ area, viewId })]);
  },
);

export const selectTotal = createSelector(selectListState, ({ view }) =>
  view === null ? 0 : (getEntity(view)?.total ?? 0),
);
