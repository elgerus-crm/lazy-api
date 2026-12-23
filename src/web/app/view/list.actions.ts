import { createActionGroup, props } from '@ngrx/store';

import type { IListCriteria } from '../ui/ui.types';
import type { View } from './view-api.service';
import type { IFailure } from './view-failure';
import type { IViewKey } from './view-key';

/** Milliseconds without another change, so that not every key sends a request. */
export const SEARCH_DELAY = 300;

/** Which records of a view are shown. */
export interface IListRequest extends IViewKey {
  offset: number;
  limit: number;
  query?: string;
  sort?: string;
}

/** Identifies a list: the records of a view, or those that are linked to one record. */
export interface IListKey extends IViewKey {
  /** The record and the view item of a linked list. */
  linked?: { entityId: string; viewItemId: string };
}

/** What the user chose for a list, with the texts for the server. */
export interface IStoredCriteria {
  criteria: IListCriteria;
  /** WHY stored: the columns that it needs are unknown when the user comes back to the list. */
  query?: string;
  sort?: string;
}

/** Answers carry their request, so an answer for another page of the list can be ignored. */
export const ListActions = createActionGroup({
  source: 'List',
  events: {
    Opened: props<{ request: IListRequest }>(),
    Loaded: props<{ request: IListRequest; view: View }>(),
    'Load Failed': props<{ request: IListRequest; failure: IFailure }>(),
    /** The records are loaded once the user stops typing. */
    'Criteria Changed': props<{ list: IViewKey; stored: IStoredCriteria }>(),
    /** By the user, or by the application when a list opens. */
    'Record Selected': props<{ list: IListKey; recordId: string }>(),
  },
});
