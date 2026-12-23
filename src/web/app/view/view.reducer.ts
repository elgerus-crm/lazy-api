import { createReducer, on } from '@ngrx/store';

import type { IProblem } from '@api/model/metadata/general/problem.ts';

import { SessionActions } from '../auth/session.actions';
import { getEntity, getValues } from './view-values';
import { isSameView } from './view-key';
import { NEW_RECORD, ViewActions } from './view.actions';
import type { View } from './view-api.service';
import type { IFailure } from './view-failure';
import type { ViewValues } from './view-values';
import type { IControlAction, IViewAddress } from './view.actions';

export type ViewStatus =
  'loading' | 'ready' | 'saving' | 'saved' | 'deleting' | 'deleted' | 'error';

/** What the server found when it ran the rules of one control event. */
export interface ICheck {
  action: IControlAction;
  values: ViewValues;
  problems: readonly IProblem[];
}

export interface IViewState {
  address: IViewAddress | null;
  /** The view as the server sent it. */
  view: View | null;
  /** What the user sees and edits. */
  values: ViewValues;
  status: ViewStatus;
  /** Attributes whose control the user has left. */
  leftAttributes: readonly string[];
  /** The last answer for each control and event. */
  checks: readonly ICheck[];
  /** Set while the status is `error`. */
  failure: IFailure | null;
}

export const initialViewState: IViewState = {
  address: null,
  view: null,
  values: {},
  status: 'loading',
  leftAttributes: [],
  checks: [],
  failure: null,
};

export function isSameAddress(left: IViewAddress | null, right: IViewAddress | null): boolean {
  return isSameView(left, right) && left?.entityId === right?.entityId;
}

function show(state: IViewState, view: View, status: ViewStatus): IViewState {
  return {
    ...state,
    view,
    values: getValues(view),
    status,
    leftAttributes: [],
    checks: [],
    failure: null,
  };
}

function getSavedAddress(address: IViewAddress, view: View): IViewAddress {
  const id = getEntity(view)?.id;
  return address.entityId === NEW_RECORD && id !== undefined
    ? { ...address, entityId: id }
    : address;
}

export function isSameAction(left: IControlAction, right: IControlAction): boolean {
  return left.controlId === right.controlId && left.event === right.event;
}

/** The messages of a changed field no longer apply. */
function withoutProblems(state: IViewState, attribute: string): IViewState {
  const isOther = ({ field }: IProblem): boolean => field !== attribute;
  const checks = state.checks.map((check) => ({
    ...check,
    problems: check.problems.filter(isOther),
  }));
  const { failure } = state;
  if (failure === null || failure.errors.every(isOther)) return { ...state, checks };
  const errors = failure.errors.filter(isOther);
  return errors.length > 0
    ? { ...state, checks, failure: { ...failure, errors } }
    : { ...state, checks, failure: null, status: 'ready' };
}

export const viewReducer = createReducer(
  initialViewState,
  on(ViewActions.opened, (_state, { address }) => ({ ...initialViewState, address })),
  on(ViewActions.loaded, (state, { address, view }) =>
    state.status === 'loading' && isSameAddress(state.address, address)
      ? show(state, view, 'ready')
      : state,
  ),
  on(ViewActions.loadFailed, (state, { address, failure }): IViewState =>
    state.status === 'loading' && isSameAddress(state.address, address)
      ? { ...state, status: 'error', failure }
      : state,
  ),
  on(ViewActions.valueChanged, (state, { attribute, value }): IViewState => ({
    ...withoutProblems(state, attribute),
    values: { ...state.values, [attribute]: value },
    ...(state.status === 'saved' ? { status: 'ready' as const } : {}),
  })),
  on(ViewActions.controlUsed, (state, { action }) =>
    action.event === 'blur' && !state.leftAttributes.includes(action.attributeName)
      ? { ...state, leftAttributes: [...state.leftAttributes, action.attributeName] }
      : state,
  ),
  // WHY compare the objects: every change, saved view or opened page creates new values.
  on(ViewActions.rulesChecked, (state, { action, values, problems }) =>
    state.values === values
      ? {
          ...state,
          checks: [
            ...state.checks.filter((check) => !isSameAction(check.action, action)),
            { action, values, problems },
          ],
        }
      : state,
  ),
  on(ViewActions.saveRequested, (state): IViewState => ({
    ...state,
    status: 'saving',
    failure: null,
  })),
  // Someone may have left the page while it was saving, and even opened it again.
  on(ViewActions.saved, (state, { address, view }) =>
    state.status === 'saving' && isSameAddress(state.address, address)
      ? // A new record has an id from now on.
        { ...show(state, view, 'saved'), address: getSavedAddress(address, view) }
      : state,
  ),
  on(ViewActions.saveFailed, (state, { address, failure }): IViewState =>
    state.status === 'saving' && isSameAddress(state.address, address)
      ? { ...state, status: 'error', failure }
      : state,
  ),
  on(ViewActions.deleteRequested, (state): IViewState => ({
    ...state,
    status: 'deleting',
    failure: null,
  })),
  // The page still needs the address, to leave the record.
  on(ViewActions.deleted, (state, { address }): IViewState =>
    isSameAddress(state.address, address)
      ? { ...initialViewState, address, status: 'deleted' }
      : state,
  ),
  on(ViewActions.deleteFailed, (state, { address, failure }): IViewState =>
    state.status === 'deleting' && isSameAddress(state.address, address)
      ? { ...state, status: 'error', failure }
      : state,
  ),
  // Ionic can create the next page before it removes this one.
  on(ViewActions.closed, (state, { address }) =>
    isSameAddress(state.address, address) ? initialViewState : state,
  ),
  on(SessionActions.signedOut, () => initialViewState),
);
