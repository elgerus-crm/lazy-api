import { createActionGroup, emptyProps, props } from '@ngrx/store';

import type { UiEventType } from '@api/model/entity/ui-event-type.type.ts';
import type { IProblem } from '@api/model/metadata/general/problem.ts';

import type { View } from './view-api.service';
import type { IFailure } from './view-failure';
import type { IViewKey } from './view-key';
import type { ViewValues } from './view-values';

export { NEW_RECORD } from '../ui/ui.types';

/** Which entity is open, and in which view. */
export interface IViewAddress extends IViewKey {
  entityId: string;
}

/** What the user did with a control. */
export interface IControlAction {
  viewItemId: string;
  controlId: string;
  attributeName: string;
  event: UiEventType;
}

/** Answers carry the address of their request, so an answer for another page can be ignored. */
export const ViewActions = createActionGroup({
  source: 'View',
  events: {
    Opened: props<{ address: IViewAddress }>(),
    Loaded: props<{ address: IViewAddress; view: View }>(),
    'Load Failed': props<{ address: IViewAddress; failure: IFailure }>(),
    'Value Changed': props<{ attribute: string; value: string }>(),
    'Control Used': props<{ action: IControlAction }>(),
    /** `values` are those that were checked, so an answer for older values can be ignored. */
    'Rules Checked': props<{
      action: IControlAction;
      values: ViewValues;
      problems: readonly IProblem[];
    }>(),
    'Save Requested': emptyProps(),
    Saved: props<{ address: IViewAddress; view: View }>(),
    'Save Failed': props<{ address: IViewAddress; failure: IFailure }>(),
    'Delete Requested': emptyProps(),
    Deleted: props<{ address: IViewAddress }>(),
    'Delete Failed': props<{ address: IViewAddress; failure: IFailure }>(),
    Closed: props<{ address: IViewAddress }>(),
  },
});
