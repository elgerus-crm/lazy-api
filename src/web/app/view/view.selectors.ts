import { createFeatureSelector, createSelector } from '@ngrx/store';

import type { IProblem } from '@api/model/metadata/general/problem.ts';

import { getEntity, getVisibleControls, hasRule, withChanges } from './view-values';
import type { ViewControl } from './view-values';
import { isSameAction } from './view.reducer';
import type { IControlAction } from './view.actions';
import type { IViewState } from './view.reducer';

/** A control with everything that is needed to draw it. */
export interface IControlState {
  viewItemId: string;
  control: ViewControl;
  value: string;
  /** What is wrong with the value, if anything. */
  message: string;
}

export const VIEW_FEATURE = 'view';

export const selectViewState = createFeatureSelector<IViewState>(VIEW_FEATURE);
export const selectAddress = createSelector(selectViewState, ({ address }) => address);
export const selectView = createSelector(selectViewState, ({ view }) => view);
export const selectValues = createSelector(selectViewState, ({ values }) => values);
export const selectStatus = createSelector(selectViewState, ({ status }) => status);
export const selectFailure = createSelector(selectViewState, ({ failure }) => failure);

/** Messages without repeating those that several checks report. */
function join(problems: readonly IProblem[]): string {
  return [...new Set(problems.map(({ message }) => message))].join('; ');
}

const selectFields = createSelector(selectView, (view) =>
  view === null ? [] : getVisibleControls(view),
);

/** Problems by field. Before saving, only fields that the user has left have any. */
const selectProblems = createSelector(selectViewState, ({ failure, checks, leftAttributes }) => [
  ...(failure?.errors ?? []),
  ...checks
    .flatMap(({ problems }) => problems)
    .filter(({ field }) => field === undefined || leftAttributes.includes(field)),
]);

export const selectControls = createSelector(
  selectFields,
  selectValues,
  selectProblems,
  (fields, values, problems): IControlState[] =>
    fields.map(({ viewItemId, control }) => ({
      viewItemId,
      control,
      value: values[control.attributeName] ?? '',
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
  { view, status, values, checks }: IViewState,
  action: IControlAction,
): IControlAction[] {
  // Saving checks everything.
  if (view === null || status === 'saving') return [];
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

/** The changed values, as the events endpoint expects them. */
export const selectChanges = createSelector(selectChangedEntity, (entity) =>
  (entity?.uiEntityItems ?? [])
    .flatMap((item) => item.uiAttributes)
    .map(({ id, value }) => ({ id, value })),
);
