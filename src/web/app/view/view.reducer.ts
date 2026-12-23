import { createReducer, on } from '@ngrx/store';

import type { IProblem } from '@api/model/metadata/general/problem.ts';

import { SessionActions } from '../auth/session.actions';
import { getEntity, getValues } from './view-values';
import { isSameView } from './view-key';
import { NEW_RECORD, ViewActions } from './view.actions';
import type { IChoice, IChoiceSearch } from '../ui/ui.types';
import type { INeighbours, View, ViewEntity } from './view-api.service';
import type { IViewKey } from './view-key';
import type { IFailure } from './view-failure';
import type { ViewValues } from './view-values';
import type { IChoiceRequest, IControlAction, IViewAddress } from './view.actions';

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
  /** The list to which the record belongs, if the page leads to its other records. */
  list: IViewKey | null;
  neighbours: INeighbours;
  /** Other pages of the linked lists, by the id of the view item. The view has the first ones. */
  linked: Readonly<Record<string, ILinkedPage>>;
  /** The last searches for choices, by the key from `toSearchKey`. */
  searches: Readonly<Record<string, IChoiceSearch>>;
  /** What the user chose in such a field. The view does not know its label. */
  chosen: Readonly<Record<string, IChoice>>;
  /** The last view, which describes the page until the next record of the same view is loaded. */
  layout: View | null;
  /** Set while the status is `error`. */
  failure: IFailure | null;
}

export interface ILinkedPage {
  /** Undefined until the first answer. */
  entity: ViewEntity | undefined;
  offset: number;
  isLoading: boolean;
}

export function toSearchKey(source: IChoiceRequest['source'], id: string): string {
  return `${source}/${id}`;
}

export const initialViewState: IViewState = {
  address: null,
  view: null,
  values: {},
  status: 'loading',
  leftAttributes: [],
  checks: [],
  list: null,
  neighbours: {},
  linked: {},
  searches: {},
  chosen: {},
  layout: null,
  failure: null,
};

export function isSameAddress(left: IViewAddress | null, right: IViewAddress | null): boolean {
  return (
    isSameView(left, right) &&
    left?.entityId === right?.entityId &&
    left?.parent?.id === right?.parent?.id
  );
}

function show(state: IViewState, view: View, status: ViewStatus): IViewState {
  return {
    ...state,
    view,
    values: getValues(view),
    status,
    leftAttributes: [],
    checks: [],
    linked: {},
    searches: {},
    chosen: {},
    failure: null,
  };
}

function getSavedAddress(address: IViewAddress, view: View): IViewAddress {
  const id = getEntity(view)?.id;
  return address.entityId === NEW_RECORD && id !== undefined
    ? { area: address.area, viewId: address.viewId, entityId: id }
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

function choose(
  { chosen, searches }: IViewState,
  attribute: string,
  value: string,
): IViewState['chosen'] {
  const choice = searches[toSearchKey('field', attribute)]?.choices.find(({ id }) => id === value);
  return choice === undefined ? chosen : { ...chosen, [attribute]: choice };
}

/** Only the last search of a field counts. */
function finishSearch(
  state: IViewState,
  { address, request }: { address: IViewAddress; request: IChoiceRequest },
  result: Partial<IChoiceSearch>,
): IViewState {
  const key = toSearchKey(request.source, request.id);
  const search = state.searches[key];
  if (search?.query !== request.query || !isSameAddress(state.address, address)) return state;
  const finished = { ...search, ...result };
  return { ...state, searches: { ...state.searches, [key]: finished } };
}

export const viewReducer = createReducer(
  initialViewState,
  on(ViewActions.opened, (state, { address, list }): IViewState => ({
    ...initialViewState,
    address,
    list: list ?? null,
    layout: isSameView(state.address, address) ? (state.view ?? state.layout) : null,
  })),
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
    chosen: choose(state, attribute, value),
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
  on(ViewActions.neighboursFound, (state, { address, neighbours }) =>
    isSameAddress(state.address, address) ? { ...state, neighbours } : state,
  ),
  on(ViewActions.choicesSearched, (state, { source, id, query }): IViewState => {
    const key = toSearchKey(source, id);
    // The last choices stay visible until the new ones are there.
    const { choices = [], hasMore = false } = state.searches[key] ?? {};
    const search: IChoiceSearch = { query, choices, hasMore, status: 'loading' };
    return { ...state, searches: { ...state.searches, [key]: search } };
  }),
  on(ViewActions.choicesFound, (state, { found, ...search }) =>
    finishSearch(state, search, { ...found, status: 'ready' }),
  ),
  on(ViewActions.choicesFailed, (state, search) =>
    finishSearch(state, search, { choices: [], hasMore: false, status: 'error' }),
  ),
  on(ViewActions.linkedPageRequested, (state, { viewItemId, offset }): IViewState => {
    const page = { entity: state.linked[viewItemId]?.entity, offset, isLoading: true };
    return { ...state, linked: { ...state.linked, [viewItemId]: page } };
  }),
  on(ViewActions.linkedPageLoaded, (state, { address, viewItemId, offset, entity }) => {
    const isCurrent =
      isSameAddress(state.address, address) && state.linked[viewItemId]?.offset === offset;
    const page = { entity, offset, isLoading: false };
    return isCurrent ? { ...state, linked: { ...state.linked, [viewItemId]: page } } : state;
  }),
  on(ViewActions.linkRequested, (state): IViewState =>
    state.status === 'error' || state.status === 'saved'
      ? { ...state, status: 'ready', failure: null }
      : state,
  ),
  on(ViewActions.linkFailed, (state, { address, failure }): IViewState =>
    isSameAddress(state.address, address)
      ? {
          ...state,
          status: 'error',
          failure,
          linked: Object.fromEntries(
            Object.entries(state.linked).map(([id, page]) => [id, { ...page, isLoading: false }]),
          ),
        }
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
      ? { ...initialViewState, address, layout: state.view, status: 'deleted' }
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
