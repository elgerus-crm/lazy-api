import { createActionGroup, emptyProps, props } from '@ngrx/store';

import type { MenuItem } from './menu.service';

export const MenuActions = createActionGroup({
  source: 'Menu',
  events: {
    'Load Requested': emptyProps(),
    Loaded: props<{ items: readonly MenuItem[] }>(),
    'Load Failed': emptyProps(),
  },
});
