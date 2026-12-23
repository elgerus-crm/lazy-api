import { createFeatureSelector, createSelector } from '@ngrx/store';

import type { IProblem } from '@api/model/metadata/general/problem.ts';

import type { IChoice, IControlState } from '../ui/ui.types';
import {
  getEntity,
  getFormItems,
  getVisibleControls,
  hasRule,
  withAllValues,
  withChanges,
} from './view-values';
import { isSameAction, toSearchKey } from './view.reducer';
import { NEW_RECORD } from './view.actions';
import type { IControlAction } from './view.actions';
import type { IViewState } from './view.reducer';

export const VIEW_FEATURE = 'view';

export const selectViewState = createFeatureSelector<IViewState>(VIEW_FEATURE);
export const selectAddress = createSelector(selectViewState, ({ address }) => address);
export const selectView = createSelector(selectViewState, ({ view }) => view);
export const selectValues = createSelector(selectViewState, ({ values }) => values);
export const selectStatus = createSelector(selectViewState, ({ status }) => status);
/** The address whose record is not loaded yet. */
export const selectLoadingAddress = createSelector(selectViewState, ({ address, status }) =>
  status === 'loading' ? address : null,
);
export const selectFailure = createSelector(selectViewState, ({ failure }) => failure);

/** Whether the server is changing the record, so that nobody else may. */
export function isBusy(status: IViewState['status']): boolean {
  return status === 'saving' || status === 'deleting';
}

/** Messages without repeating those that several checks report. */
function join(problems: readonly IProblem[]): string {
  return [...new Set(problems.map(({ message }) => message))].join('; ');
}

const selectFields = createSelector(selectView, (view) =>
  view === null
    ? []
    : getFormItems(view).flatMap((item) =>
        getVisibleControls(item).map((control) => ({ viewItemId: item.id, control })),
      ),
);

const selectAttributes = createSelector(selectView, (view) => {
  const items = view === null ? [] : (getEntity(view)?.uiEntityItems ?? []);
  return new Map(items.flatMap((item) => item.uiAttributes).map((item) => [item.id, item]));
});

/** Problems by field. Before saving, only fields that the user has left have any. */
const selectProblems = createSelector(selectViewState, ({ failure, checks, leftAttributes }) => [
  ...(failure?.errors ?? []),
  ...checks
    .flatMap(({ problems }) => problems)
    .filter(({ field }) => field === undefined || leftAttributes.includes(field)),
]);

/** Adds a choice that the user found with a search. */
function withChoice(choices: readonly IChoice[], choice: IChoice | undefined): readonly IChoice[] {
  const isNew = choice !== undefined && choices.every(({ id }) => id !== choice.id);
  return isNew ? [...choices, choice] : choices;
}

export const selectControls = createSelector(
  selectFields,
  selectAttributes,
  selectValues,
  selectProblems,
  selectViewState,
  (fields, attributes, values, problems, { status, searches, chosen }): IControlState[] =>
    fields.map(({ viewItemId, control }) => ({
      id: control.id,
      viewItemId,
      attributeName: control.attributeName,
      controlType: control.controlType,
      label: control.label,
      value: values[control.attributeName] ?? '',
      isNumber: attributes.get(control.attributeName)?.type === 'number',
      isRequired: control.requiredLevel === 'REQUIRED',
      isDisabled: control.isDisabled === true || isBusy(status),
      choices: withChoice(
        attributes.get(control.attributeName)?.choices ?? [],
        chosen[control.attributeName],
      ),
      hasMoreChoices: attributes.get(control.attributeName)?.hasMoreChoices === true,
      search: searches[toSearchKey('field', control.attributeName)],
      message: join(problems.filter(({ field }) => field === control.attributeName)),
    })),
);

/** The message below the form: everything that does not belong to a visible field. */
export const selectFormMessage = createSelector(
  selectFields,
  selectProblems,
  selectFailure,
  (fields, problems, failure) => {
    const shown = new Set(fields.map(({ control }) => control.attributeName));
    const others = join(problems.filter(({ field }) => field === undefined || !shown.has(field)));
    if (others !== '' || failure === null) return others;
    return failure.errors.length > 0 ? 'Correct the marked fields.' : failure.message;
  },
);

/** The checks that an event needs. */
export function getActionsToCheck(
  { address, view, status, values, checks }: IViewState,
  action: IControlAction,
): IControlAction[] {
  // Saving checks everything, and the server can check only saved records.
  if (view === null || isBusy(status) || address?.entityId === NEW_RECORD) return [];
  // WHY: a rule can compare two fields, so a message may be outdated after a change in another one.
  const outdated =
    action.event === 'blur'
      ? checks.filter((check) => check.problems.length > 0 && check.values !== values)
      : [];
  return [
    ...(hasRule(view, action.attributeName, action.event) ? [action] : []),
    ...outdated.map((check) => check.action).filter((other) => !isSameAction(other, action)),
  ];
}

/** The entity with only the changed attributes, or undefined if nothing can be saved. */
export const selectChangedEntity = createSelector(selectView, selectValues, (view, values) => {
  const entity = view === null ? undefined : getEntity(view);
  return entity === undefined ? undefined : withChanges(entity, values);
});

/** What saving sends to the server. */
export const selectSavedEntity = createSelector(
  selectViewState,
  selectChangedEntity,
  ({ view, values, address }, changed) => {
    const entity = view === null ? undefined : getEntity(view);
    return entity !== undefined && address?.entityId === NEW_RECORD
      ? withAllValues(entity, values)
      : changed;
  },
);

/** The changed values, as the events endpoint expects them. */
export const selectChanges = createSelector(selectChangedEntity, (entity) =>
  (entity?.uiEntityItems ?? [])
    .flatMap((item) => item.uiAttributes)
    .map(({ id, value }) => ({ id, value })),
);
