import { describe, expect, it } from '@jest/globals';

import { SessionActions } from '../auth/session.actions';
import { ListActions } from './list.actions';
import { initialListState, listReducer, toSelectionKey } from './list.reducer';
import { NEW_RECORD, ViewActions } from './view.actions';
import type { IListKey, IListRequest } from './list.actions';
import type { IListState } from './list.reducer';
import type { View } from './view-api.service';

const first: IListRequest = { area: 'business', viewId: 'contacts', offset: 0, limit: 50 };
const second = { ...first, offset: 50 };
const view = { id: 'contacts' } as View;
const failure = { message: 'Failed', errors: [], isSignedOut: false };
const loading = listReducer(initialListState, ListActions.opened({ request: first }));
const loaded = listReducer(loading, ListActions.loaded({ request: first, view }));

describe('listReducer', () => {
  it('keeps the records while another page of the same list loads', () => {
    const next = listReducer(loaded, ListActions.opened({ request: second }));
    expect(next).toMatchObject({ view, status: 'loading', request: second });
    const other = listReducer(loaded, ListActions.opened({ request: { ...first, viewId: 'x' } }));
    expect(other.view).toBeNull();
  });

  it('ignores late answers for another page', () => {
    const next = listReducer(loaded, ListActions.opened({ request: second }));
    expect(listReducer(next, ListActions.loaded({ request: first, view }))).toBe(next);
    expect(listReducer(next, ListActions.loadFailed({ request: first, failure }))).toBe(next);
  });

  it('loads again after saving, but not for a record of another view', () => {
    const save = (viewId: string): ReturnType<typeof ViewActions.saved> =>
      ViewActions.saved({ address: { area: 'business', viewId, entityId: '1' }, view });
    expect(listReducer(loaded, save('contacts')).status).toBe('loading');
    expect(listReducer(loaded, save('accounts'))).toBe(loaded);
  });

  it('ignores answers for another search, and selects a row again', () => {
    const search = { ...first, query: 'x' };
    expect(loaded.isFresh).toBe(true);
    const next = listReducer(
      { ...loaded, isFresh: false },
      ListActions.opened({ request: search }),
    );
    expect(next).toMatchObject({ view, isFresh: true });
    expect(listReducer(next, ListActions.loaded({ request: first, view }))).toBe(next);
  });

  it('loads the previous page if the last record of a page was deleted', () => {
    const withRows = (count: number): View =>
      ({ entityObject: { contact: { uiEntityItems: Array(count).fill({}) } } }) as unknown as View;
    const address = { area: 'business', viewId: 'contacts', entityId: '1' } as const;
    const remove = (count: number): IListState => {
      const opened = listReducer(initialListState, ListActions.opened({ request: second }));
      const request = { request: second, view: withRows(count) };
      return listReducer(
        listReducer(opened, ListActions.loaded(request)),
        ViewActions.deleted({ address }),
      );
    };
    expect(remove(1)).toMatchObject({ status: 'loading', request: { offset: 0 } });
    expect(remove(2)).toMatchObject({ status: 'loading', request: { offset: 50 } });
  });

  it('forgets everything when the user signs out', () => {
    expect(listReducer(loaded, SessionActions.signedOut())).toEqual(initialListState);
  });

  it('keeps one selected record for each list', () => {
    const list = { area: 'business', viewId: 'contacts' } as const;
    const linked = { ...list, linked: { entityId: '1', viewItemId: 'people' } };
    const select = (state: IListState, key: IListKey, recordId: string): IListState =>
      listReducer(state, ListActions.recordSelected({ list: key, recordId }));
    const state = select(select(select(loaded, list, '1'), linked, '7'), list, '2');
    expect(state.selections).toEqual({
      [toSelectionKey(list)]: '2',
      [toSelectionKey(linked)]: '7',
    });
    // Also after the user has opened another list.
    const other = { ...first, viewId: 'accounts' };
    const later = listReducer(state, ListActions.opened({ request: other }));
    expect(later.selections).toBe(state.selections);
  });

  it('selects the open record, but not a new one until it is saved', () => {
    const address = { area: 'business', viewId: 'contacts', entityId: '1' } as const;
    const key = toSelectionKey(address);
    const opened = listReducer(loaded, ViewActions.opened({ address }));
    expect(opened.selections).toEqual({ [key]: '1' });

    const draft = { ...address, entityId: NEW_RECORD };
    const creating = listReducer(opened, ViewActions.opened({ address: draft }));
    expect(creating.selections).toEqual({});
    const saved = { id: 'contacts', entityObject: { contact: { id: '9' } } } as unknown as View;
    const created = listReducer(creating, ViewActions.saved({ address: draft, view: saved }));
    expect(created.selections).toEqual({ [key]: '9' });
  });

  it('is fresh until another page of the list opens', () => {
    expect(loaded.isFresh).toBe(true);
    expect(listReducer(loaded, ListActions.opened({ request: second })).isFresh).toBe(false);
  });
});
