import { inject, Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { MenuActions } from './menu.actions';
import { selectMenuItems, selectMenuStatus } from './menu.reducer';

/** The views that the user can open, for components, which do not use the store themselves. */
@Injectable({ providedIn: 'root' })
export class MenuFacade {
  private readonly store = inject(Store);

  readonly items = this.store.selectSignal(selectMenuItems);
  readonly status = this.store.selectSignal(selectMenuStatus);

  /** Loads the menu unless it is there already. */
  load(): void {
    const status = this.status();
    if (status === 'idle' || status === 'error') this.store.dispatch(MenuActions.loadRequested());
  }
}
