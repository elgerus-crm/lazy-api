import { createActionGroup, emptyProps, props } from '@ngrx/store';

import type { UiEventType } from '@api/model/entity/ui-event-type.type.ts';
import type { IProblem } from '@api/model/metadata/general/problem.ts';

import type { IParent } from '../ui/ui.types';
import type { IFoundChoices, INeighbours, View, ViewEntity } from './view-api.service';
import type { IFailure } from './view-failure';
import type { IViewKey } from './view-key';
import type { ViewValues } from './view-values';

export { NEW_RECORD } from '../ui/ui.types';

/** Which entity is open, and in which view. */
export interface IViewAddress extends IViewKey {
  entityId: string;
  /** The record to which a new one belongs. */
  parent?: IParent;
}

/** What the user did with a control. */
export interface IControlAction {
  viewItemId: string;
  controlId: string;
  attributeName: string;
  event: UiEventType;
}

/** A search for the choices of a field, or for records that a linked list can get. */
export interface IChoiceRequest {
  source: 'field' | 'linked';
  /** Name of the attribute, or id of the view item with the list. */
  id: string;
  query: string;
}

export interface ILinkRequest {
  kind: 'link' | 'unlink';
  viewItemId: string;
  recordId: string;
}

/** Answers carry the address of their request, so an answer for another page can be ignored. */
export const ViewActions = createActionGroup({
  source: 'View',
  events: {
    /** `list` names the list with the records before and after this one, if the page leads to them. */
    Opened: props<{ address: IViewAddress; list?: IViewKey }>(),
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
    'Neighbours Found': props<{ address: IViewAddress; neighbours: INeighbours }>(),
    /** The server is asked once the user stops typing. */
    'Choices Searched': props<IChoiceRequest>(),
    'Choices Found': props<{
      address: IViewAddress;
      request: IChoiceRequest;
      found: IFoundChoices;
    }>(),
    'Choices Failed': props<{ address: IViewAddress; request: IChoiceRequest }>(),
    'Linked Page Requested': props<{ viewItemId: string; offset: number }>(),
    'Linked Page Loaded': props<{
      address: IViewAddress;
      viewItemId: string;
      offset: number;
      entity: ViewEntity;
    }>(),
    'Link Requested': props<{ change: ILinkRequest }>(),
    /** The server has added or removed the link. */
    'Link Changed': props<{ address: IViewAddress; change: ILinkRequest }>(),
    'Link Failed': props<{ address: IViewAddress; failure: IFailure }>(),
    'Delete Requested': emptyProps(),
    Deleted: props<{ address: IViewAddress }>(),
    'Delete Failed': props<{ address: IViewAddress; failure: IFailure }>(),
    Closed: props<{ address: IViewAddress }>(),
  },
});
