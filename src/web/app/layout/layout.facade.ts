import { computed, inject, Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { LayoutActions } from './layout.actions';
import { selectDensity } from './layout.reducer';

/** The chosen layout, for components, which do not use the store themselves. */
@Injectable({ providedIn: 'root' })
export class LayoutFacade {
  private readonly store = inject(Store);
  private readonly density = this.store.selectSignal(selectDensity);

  readonly isCompact = computed(() => this.density() === 'compact');

  setCompact(isCompact: boolean): void {
    this.store.dispatch(LayoutActions.densityChosen({ density: isCompact ? 'compact' : 'roomy' }));
  }
}
