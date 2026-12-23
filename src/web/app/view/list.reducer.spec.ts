import { describe, expect, it } from '@jest/globals';

import { SessionActions } from '../auth/session.actions';
import { ListActions } from './list.actions';
import { initialListState, listReducer } from './list.reducer';
import { ViewActions } from './view.actions';
import type { IListRequest } from './list.actions';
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

  it('forgets everything when the user signs out', () => {
    expect(listReducer(loaded, SessionActions.signedOut())).toEqual(initialListState);
  });
});
