import { createSelector } from '@ngrx/store';

import { selectListState, selectRows, selectTotal } from './list.selectors';
import { getEntity, getVisibleControls } from './view-values';
import { NEW_RECORD } from './view.actions';
import {
  selectAddress,
  selectControls,
  selectFormMessage,
  selectView,
  selectViewState,
} from './view.selectors';
import type { IListState as IListFeatureState } from './list.reducer';
import type { IItemState, IListState, IPageState } from '../ui/ui.types';

/** The view that describes the page. The list and the open record both contain it. */
export const selectLayout = createSelector(
  selectView,
  selectListState,
  (view, list) => view ?? list.view,
);

const selectItems = createSelector(selectLayout, selectControls, (layout, controls): IItemState[] =>
  Object.values(layout?.viewItems ?? {})
    // Linked records have no place on the page yet.
    .filter(({ objectItem }) => objectItem === undefined)
    .map((item) => ({
      id: item.id,
      name: item.name,
      itemType: item.itemType,
      slotNumber: item.slotNumber,
      controls: controls.filter(({ viewItemId }) => viewItemId === item.id),
      columns: getVisibleControls(item).map(({ label }) => label),
    })),
);

const selectList = createSelector(
  selectListState,
  selectRows,
  selectTotal,
  ({ request, status }, rows, total): IListState => ({
    rows,
    total,
    offset: request?.offset ?? 0,
    limit: request?.limit ?? 0,
    isLoading: status === 'loading',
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
    title: layout?.name ?? '',
    viewType: layout?.viewType ?? 'main',
    canCreate: layout?.canCreate === true,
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
