import { describe, expect, it } from '@jest/globals';

import examples from '../../../../examples/ui-view.json' with { type: 'json' };

import { SessionActions } from '../auth/session.actions';
import { NEW_RECORD, ViewActions } from './view.actions';
import { initialViewState, viewReducer } from './view.reducer';
import {
  getActionsToCheck,
  selectChanges,
  selectFormMessage,
  VIEW_FEATURE,
} from './view.selectors';
import type { IControlAction, IViewAddress } from './view.actions';
import type { IViewState } from './view.reducer';
import type { View } from './view-api.service';

const address: IViewAddress = { area: 'business', viewId: 'account-view', entityId: 'acc_67890' };
const other: IViewAddress = { area: 'business', viewId: 'account-view', entityId: 'acc_67891' };
const view = examples[0] as unknown as View;
const failure = { message: 'Failed', errors: [], isSignedOut: false };
const action: IControlAction = {
  viewItemId: 'view-item-003',
  controlId: 'accountCreditLimitTextBox',
  attributeName: 'creditLimit',
  event: 'blur',
};

type ViewAction = Parameters<typeof viewReducer>[1];

function reduce(state: IViewState, ...actions: ViewAction[]): IViewState {
  return actions.reduce((current, next) => viewReducer(current, next), state);
}

const opened = reduce(initialViewState, ViewActions.opened({ address }));
const loaded = reduce(opened, ViewActions.loaded({ address, view }));
const saving = reduce(loaded, ViewActions.saveRequested());

describe('viewReducer', () => {
  it('shows a loaded view', () => {
    expect(opened).toMatchObject({ address, view: null, status: 'loading' });
    expect(loaded).toMatchObject({ view, status: 'ready', values: { creditLimit: '15000.5' } });
  });

  it.each([
    ['a view', opened, ViewActions.loaded({ address: other, view })],
    ['a failure to load', opened, ViewActions.loadFailed({ address: other, failure })],
    ['a saved view', saving, ViewActions.saved({ address: other, view })],
    ['a failure to save', saving, ViewActions.saveFailed({ address: other, failure })],
    ['closing', loaded, ViewActions.closed({ address: other })],
    ['a saved view after opening the page again', opened, ViewActions.saved({ address, view })],
  ])('ignores %s of another page', (_case, state, late) => {
    expect(viewReducer(state, late)).toBe(state);
  });

  it('keeps the values when saving fails', () => {
    const changed = ViewActions.valueChanged({ attribute: 'email', value: 'x' });
    const failed = ViewActions.saveFailed({ address, failure });
    expect(reduce(loaded, changed, ViewActions.saveRequested(), failed)).toMatchObject({
      status: 'error',
      failure,
      values: { email: 'x' },
    });
  });

  it('forgets everything when the page closes or the user signs out', () => {
    expect(reduce(loaded, ViewActions.closed({ address }))).toEqual(initialViewState);
    expect(reduce(loaded, SessionActions.signedOut())).toEqual(initialViewState);
  });

  it('knows the id of a new record after saving it', () => {
    const created = { ...address, entityId: NEW_RECORD };
    const state = reduce(
      initialViewState,
      ViewActions.opened({ address: created }),
      ViewActions.loaded({ address: created, view }),
      ViewActions.saveRequested(),
      ViewActions.saved({ address: created, view }),
    );
    expect(state).toMatchObject({ address, status: 'saved' });
  });

  it('keeps the last answer for each control and event', () => {
    const problems = [{ field: 'creditLimit', message: 'x' }];
    const answer = { action, values: loaded.values };
    const { checks } = reduce(
      loaded,
      ViewActions.rulesChecked({ ...answer, problems }),
      ViewActions.rulesChecked({ ...answer, problems: [] }),
    );
    expect(checks).toEqual([{ ...answer, problems: [] }]);
  });
});

describe('selectors', () => {
  it('chooses the checks from the rules in the view', () => {
    expect(getActionsToCheck(loaded, action)).toEqual([action]);
    expect(getActionsToCheck(loaded, { ...action, event: 'keyChange' })).toEqual([]);
    expect(getActionsToCheck(loaded, { ...action, attributeName: 'email' })).toEqual([]);
    expect(getActionsToCheck(saving, action)).toEqual([]);
    const created = { ...loaded, address: { ...address, entityId: NEW_RECORD } };
    expect(getActionsToCheck(created, action)).toEqual([]);
  });

  it('finds only changed values', () => {
    const changed = ViewActions.valueChanged({ attribute: 'email', value: 'x' });
    expect(selectChanges({ [VIEW_FEATURE]: reduce(loaded, changed) })).toEqual([
      { id: 'email', value: 'x' },
    ]);
  });

  it('shows the message of a failure without fields', () => {
    const failed = reduce(saving, ViewActions.saveFailed({ address, failure }));
    expect(selectFormMessage({ [VIEW_FEATURE]: failed })).toBe('Failed');
  });
});
