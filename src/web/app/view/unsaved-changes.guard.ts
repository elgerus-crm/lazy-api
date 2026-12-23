import { inject } from '@angular/core';
import type { CanDeactivateFn } from '@angular/router';

import { UiViewFacade } from './ui-view.facade';

/** Asks before the user loses what they typed. */
export const confirmUnsavedChanges: CanDeactivateFn<unknown> = () =>
  !inject(UiViewFacade).hasChanges() ||
  window.confirm('Your changes are not saved. Continue without saving them?');
