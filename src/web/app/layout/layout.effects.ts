import { DOCUMENT, inject, Injectable } from '@angular/core';

import { Actions, createEffect, ofType, ROOT_EFFECTS_INIT } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { filter, map, tap } from 'rxjs';

import { LayoutActions } from './layout.actions';
import { selectDensity } from './layout.reducer';
import type { Density } from './layout.reducer';

export const DENSITY_KEY = 'lazy-api.density';

/** Keeps the chosen layout in the browser, and shows it. */
@Injectable()
export class LayoutEffects {
  private readonly actions = inject(Actions);
  private readonly store = inject(Store);
  private readonly document = inject(DOCUMENT);

  readonly restore = createEffect(() =>
    this.actions.pipe(
      ofType(ROOT_EFFECTS_INIT),
      map(() => this.read()),
      filter((density) => density !== undefined),
      map((density) => LayoutActions.densityRestored({ density })),
    ),
  );

  readonly save = createEffect(
    () =>
      this.actions.pipe(
        ofType(LayoutActions.densityChosen),
        tap(({ density }) => {
          this.write(density);
        }),
      ),
    { dispatch: false },
  );

  readonly show = createEffect(
    () =>
      this.store.select(selectDensity).pipe(
        tap((density) => {
          this.document.documentElement.dataset['density'] = density;
        }),
      ),
    { dispatch: false },
  );

  private read(): Density | undefined {
    try {
      const saved = localStorage.getItem(DENSITY_KEY);
      return saved === 'compact' || saved === 'roomy' ? saved : undefined;
    } catch {
      // WHY: a browser can block storage. The default layout then applies.
      return undefined;
    }
  }

  private write(density: Density): void {
    try {
      localStorage.setItem(DENSITY_KEY, density);
    } catch {
      // WHY: a browser can block storage. The choice then lasts until the page is closed.
    }
  }
}
