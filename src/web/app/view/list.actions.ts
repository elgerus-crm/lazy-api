import { createActionGroup, props } from '@ngrx/store';

import type { View } from './view-api.service';
import type { IFailure } from './view-failure';
import type { IViewKey } from './view-key';

/** Which records of a view are shown. */
export interface IListRequest extends IViewKey {
  offset: number;
  limit: number;
}

/** Answers carry their request, so an answer for another page of the list can be ignored. */
export const ListActions = createActionGroup({
  source: 'List',
  events: {
    Opened: props<{ request: IListRequest }>(),
    Loaded: props<{ request: IListRequest; view: View }>(),
    'Load Failed': props<{ request: IListRequest; failure: IFailure }>(),
  },
});
