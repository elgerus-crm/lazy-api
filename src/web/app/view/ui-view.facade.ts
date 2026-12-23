import { computed, inject, Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import type {
  IControlUse,
  IListCriteria,
  IPageState,
  IRowSelection,
  IValueChange,
} from '../ui/ui.types';
import { ListActions } from './list.actions';
import { toQuery, toSort } from './list-query';
import { toSelectionKey } from './list.reducer';
import { selectListState, selectRows, selectTotal } from './list.selectors';
import { selectLayout, selectPage, toLinkedKey } from './page.selectors';
import { isSameView } from './view-key';
import { NEW_RECORD, ViewActions } from './view.actions';
import { isSameAddress } from './view.reducer';
import {
  isBusy,
  selectAddress,
  selectChangedEntity,
  selectChanges,
  selectStatus,
} from './view.selectors';
import type { IViewKey } from './view-key';
import type { IViewAddress } from './view.actions';

const PAGE_LIMIT = 50;
/** The most records that the server sends at once. */
const MAXIMUM_LIMIT = 200;

/** The open view for pages, which do not use the store themselves. */
@Injectable({ providedIn: 'root' })
export class UiViewFacade {
  private readonly store = inject(Store);
  private readonly address = this.store.selectSignal(selectAddress);
  private readonly status = this.store.selectSignal(selectStatus);
  private readonly changedEntity = this.store.selectSignal(selectChangedEntity);
  private readonly changes = this.store.selectSignal(selectChanges);
  private readonly layout = this.store.selectSignal(selectLayout);
  private readonly list = this.store.selectSignal(selectListState);
  private readonly rows = this.store.selectSignal(selectRows);
  private readonly total = this.store.selectSignal(selectTotal);
  /** WHY: Ionic creates the next page before it removes the last one. */
  private currentPage: object | undefined;

  readonly page = this.store.selectSignal(selectPage);
  readonly hasChanges = computed(() => this.changes().length > 0);

  /** Undefined until the view is loaded. */
  getViewType(viewId: string): IPageState['viewType'] | undefined {
    const layout = this.layout();
    return layout?.id === viewId ? layout.viewType : undefined;
  }

  getFirstId(viewId: string): string | undefined {
    const { view, status } = this.list();
    // WHY: until the list is loaded again, its first record can be the deleted one.
    return view?.id === viewId && status === 'ready' ? this.rows()[0]?.id : undefined;
  }

  /** The selected record of a list that shows the form on the same page, once the list is loaded. */
  getSelectedId(view: IViewKey): string | undefined {
    const { request, status } = this.list();
    if (status !== 'ready' || !isSameView(request, view)) return undefined;
    if (this.page().items.some(({ linked, openView }) => !linked && openView)) return undefined;
    return this.rows().find(({ isSelected }) => isSelected)?.id;
  }

  /** The id that the server gave to the new record on this page. */
  getCreatedId(view: IViewKey): string | undefined {
    const address = this.address();
    return this.status() === 'saved' &&
      address !== null &&
      isSameView(address, view) &&
      address.entityId !== NEW_RECORD
      ? address.entityId
      : undefined;
  }

  isDeleted(address: IViewAddress): boolean {
    return this.status() === 'deleted' && isSameAddress(this.address(), address);
  }

  /**
   * Shows the record on the given page, and loads it unless it is open already. Without an address, no
   * record is open.
   */
  open(page: object, address?: IViewAddress): void {
    this.currentPage = page;
    if (address === undefined) return this.closeRecord();
    if (!isSameAddress(this.address(), address)) {
      this.store.dispatch(ViewActions.opened({ address }));
    }
  }

  /** Loads the first page of the list, unless the list is open already. */
  openList(view: IViewKey): void {
    const { request, status } = this.list();
    if (!isSameView(request, view) || status === 'error') this.loadList(view, 0, PAGE_LIMIT);
  }

  /** Loads enough records to find the previous and the next one. */
  openNeighbours(view: IViewKey): void {
    const { request, status } = this.list();
    const isEnough =
      request !== null &&
      isSameView(request, view) &&
      (request.limit === MAXIMUM_LIMIT ||
        (status === 'ready' && this.rows().length === this.total()));
    if (!isEnough) this.loadList(view, 0, MAXIMUM_LIMIT);
  }

  turnPage(view: IViewKey, offset: number): void {
    this.loadList(view, Math.max(offset, 0), PAGE_LIMIT);
  }

  search({ area, viewId }: IViewKey, criteria: IListCriteria): void {
    const columns = this.page()
      .items.filter(({ itemType, linked }) => itemType === 'list' && linked === undefined)
      .flatMap((item) => item.columns);
    const stored = { criteria, query: toQuery(columns, criteria), sort: toSort(criteria) };
    this.store.dispatch(ListActions.criteriaChanged({ list: { area, viewId }, stored }));
  }

  /** Selects a record of the view, or one that is linked to the open record. */
  select({ area, viewId }: IViewKey, { recordId, linkedItemId }: IRowSelection): void {
    const address = this.address();
    if (linkedItemId === undefined) {
      this.store.dispatch(ListActions.recordSelected({ list: { area, viewId }, recordId }));
    } else if (address !== null) {
      const list = toLinkedKey(address, linkedItemId);
      this.store.dispatch(ListActions.recordSelected({ list, recordId }));
    }
  }

  change({ control, value }: IValueChange): void {
    this.store.dispatch(ViewActions.valueChanged({ attribute: control.attributeName, value }));
  }

  /** Reports what the user did with a control. Its rules run if there are any for this event. */
  use({ control, event }: IControlUse): void {
    const { id: controlId, viewItemId, attributeName } = control;
    this.store.dispatch(
      ViewActions.controlUsed({ action: { viewItemId, controlId, attributeName, event } }),
    );
  }

  save(): void {
    if (this.changedEntity() === undefined || isBusy(this.status())) return;
    this.store.dispatch(ViewActions.saveRequested());
  }

  delete(): void {
    if (this.page().canDelete && !isBusy(this.status())) {
      this.store.dispatch(ViewActions.deleteRequested());
    }
  }

  /** Forgets the record of a page that ends, unless another page shows one already. */
  close(page: object): void {
    if (this.currentPage === page) this.closeRecord();
  }

  private closeRecord(): void {
    const address = this.address();
    if (address !== null) this.store.dispatch(ViewActions.closed({ address }));
  }

  private loadList({ area, viewId }: IViewKey, offset: number, limit: number): void {
    const { query, sort } = this.list().criteria[toSelectionKey({ area, viewId })] ?? {};
    const request = { area, viewId, offset, limit, query, sort };
    this.store.dispatch(ListActions.opened({ request }));
  }
}
