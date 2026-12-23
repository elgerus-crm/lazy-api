import { createSelector } from '@ngrx/store';

import { toSelectionKey } from './list.reducer';
import { selectListState, selectRows, selectTotal, toRows } from './list.selectors';
import { getEntity, getVisibleControls } from './view-values';
import { NEW_RECORD } from './view.actions';
import {
  selectAddress,
  selectControls,
  selectFormMessage,
  selectView,
  selectViewState,
} from './view.selectors';
import type { IListKey } from './list.actions';
import type { IListState as IListFeatureState } from './list.reducer';
import type { IViewAddress } from './view.actions';
import type { IItemState, IListCriteria, IListState, IPageState } from '../ui/ui.types';

/** The view that describes the page. The list and the open record both contain it. */
export const selectLayout = createSelector(
  selectView,
  selectListState,
  (view, list) => view ?? list.view,
);

export function toLinkedKey(
  { area, viewId, entityId }: IViewAddress,
  viewItemId: string,
): IListKey {
  return { area, viewId, linked: { entityId, viewItemId } };
}

/** Linked records by the id of their view item. Only a saved record has any. */
const selectLinked = createSelector(
  selectView,
  selectAddress,
  selectListState,
  (view, address, { selections }): ReadonlyMap<string, IListState> => {
    if (view === null || address === null || address.entityId === NEW_RECORD) return new Map();
    return new Map(
      Object.values(view.viewItems).flatMap((item) => {
        if (item.objectItem === undefined) return [];
        const entity = view.entityObject[item.objectItem];
        const key = toSelectionKey(toLinkedKey(address, item.id));
        const rows = toRows(entity, [item], selections[key]);
        const total = entity?.total ?? rows.length;
        const list = { rows, total, offset: 0, limit: rows.length, isLoading: false };
        return [[item.id, list] as const];
      }),
    );
  },
);

/** The first record of each linked list in which none is selected. */
export const selectMissingSelections = createSelector(
  selectAddress,
  selectLinked,
  (address, linked) =>
    [...linked].flatMap(([viewItemId, { rows }]) => {
      const [first] = rows;
      if (address === null || first === undefined || rows.some(({ isSelected }) => isSelected)) {
        return [];
      }
      return [{ list: toLinkedKey(address, viewItemId), recordId: first.id }];
    }),
);

const selectItems = createSelector(
  selectLayout,
  selectControls,
  selectLinked,
  (layout, controls, linked): IItemState[] =>
    Object.values(layout?.viewItems ?? {})
      .filter(({ id, objectItem }) => objectItem === undefined || linked.has(id))
      .map((item) => ({
        id: item.id,
        name: item.name,
        itemType: item.itemType,
        slotNumber: item.slotNumber,
        controls: controls.filter(({ viewItemId }) => viewItemId === item.id),
        columns: getVisibleControls(item).map(
          ({ attributeName, label, valueType, isSortable }) => ({
            attributeName,
            label,
            valueType,
            isSortable: isSortable === true,
          }),
        ),
        linked: linked.get(item.id),
        openView: item.openView,
      })),
);

const NO_CRITERIA: IListCriteria = { search: '', filters: {} };

const selectList = createSelector(
  selectListState,
  selectRows,
  selectTotal,
  ({ request, status, criteria }, rows, total): IListState => ({
    rows,
    total,
    offset: request?.offset ?? 0,
    limit: request?.limit ?? 0,
    isLoading: status === 'loading',
    criteria: (request && criteria[toSelectionKey(request)]?.criteria) ?? NO_CRITERIA,
  }),
);

const selectNeighbours = createSelector(selectRows, selectAddress, (rows, address) => {
  const index = rows.findIndex(({ id }) => id === address?.entityId);
  return index === -1
    ? { previousId: undefined, nextId: undefined }
    : { previousId: rows[index - 1]?.id, nextId: rows[index + 1]?.id };
});

const selectRecord = createSelector(selectView, selectAddress, (view, address) => {
  const entity = view === null ? undefined : getEntity(view);
  return entity === undefined
    ? undefined
    : { id: entity.id, name: entity.name, isNew: address?.entityId === NEW_RECORD };
});

/** The status of a page without an open record. WHY not `ready` after an error: the list would seem empty. */
function toPageStatus(status: IListFeatureState['status']): IPageState['status'] {
  return status === 'idle' ? 'ready' : status;
}

/** Everything that the page draws. */
export const selectPage = createSelector(
  selectLayout,
  selectItems,
  selectList,
  selectNeighbours,
  selectRecord,
  selectViewState,
  selectListState,
  selectFormMessage,
  (
    layout,
    items,
    list,
    neighbours,
    record,
    view,
    { failure, status },
    formMessage,
  ): IPageState => ({
    viewId: layout?.id ?? '',
    title: layout?.name ?? '',
    viewType: layout?.viewType ?? 'main',
    canCreate: layout?.canCreate === true,
    // WHY not the layout: a list does not know which record is open.
    canDelete: view.view?.canDelete === true,
    slots: layout?.slots ?? [],
    items,
    list,
    ...neighbours,
    record,
    status: view.address === null ? toPageStatus(status) : view.status,
    message: formMessage || (failure?.message ?? ''),
    isSignedOut: view.failure?.isSignedOut === true,
  }),
);
