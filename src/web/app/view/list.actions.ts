import { createActionGroup, props } from '@ngrx/store';

import type { View } from './view-api.service';
import type { IFailure } from './view-failure';
import type { IViewKey } from './view-key';

/** Which records of a view are shown. */
export interface IListRequest extends IViewKey {
  offset: number;
  limit: number;
}

/** Identifies a list: the records of a view, or those that are linked to one record. */
export interface IListKey extends IViewKey {
  /** The record and the view item of a linked list. */
  linked?: { entityId: string; viewItemId: string };
}

/** Answers carry their request, so an answer for another page of the list can be ignored. */
export const ListActions = createActionGroup({
  source: 'List',
  events: {
    Opened: props<{ request: IListRequest }>(),
    Loaded: props<{ request: IListRequest; view: View }>(),
    'Load Failed': props<{ request: IListRequest; failure: IFailure }>(),
    /** By the user, or by the application when a list opens. */
    'Record Selected': props<{ list: IListKey; recordId: string }>(),
  },
});
