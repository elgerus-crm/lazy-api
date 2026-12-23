import { createActionGroup, props } from '@ngrx/store';

import type { Density } from './layout.reducer';

export const LayoutActions = createActionGroup({
  source: 'Layout',
  events: {
    /** The browser still has an earlier choice. */
    'Density Restored': props<{ density: Density }>(),
    'Density Chosen': props<{ density: Density }>(),
  },
});
