import { inject, Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { SessionActions } from './session.actions';
import { selectHasSignOutFailed, selectUser } from './session.reducer';

/** The signed-in user for components, which do not use the store themselves. */
@Injectable({ providedIn: 'root' })
export class SessionFacade {
  private readonly store = inject(Store);

  readonly user = this.store.selectSignal(selectUser);
  readonly hasSignOutFailed = this.store.selectSignal(selectHasSignOutFailed);

  load(): void {
    this.store.dispatch(SessionActions.loadRequested());
  }

  signOut(): void {
    this.store.dispatch(SessionActions.signOutRequested());
  }
}
