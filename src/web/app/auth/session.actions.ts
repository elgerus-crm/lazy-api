import { createActionGroup, emptyProps, props } from '@ngrx/store';

import type { User } from './session.service';

export const SessionActions = createActionGroup({
  source: 'Session',
  events: {
    'Load Requested': emptyProps(),
    Loaded: props<{ user: User }>(),
    'Load Failed': emptyProps(),
    'Sign Out Requested': emptyProps(),
    'Signed Out': emptyProps(),
    'Sign Out Failed': emptyProps(),
  },
});
