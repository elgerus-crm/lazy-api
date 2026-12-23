import { inject, Injectable } from '@angular/core';

import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, filter, map, of, switchMap, takeUntil, withLatestFrom } from 'rxjs';

import { SessionActions } from '../auth/session.actions';
import { ViewActions } from '../view/view.actions';
import { MenuActions } from './menu.actions';
import { selectMenuStatus } from './menu.reducer';
import { MenuService } from './menu.service';

/** Loads the menu. */
@Injectable()
export class MenuEffects {
  private readonly actions = inject(Actions);
  private readonly store = inject(Store);
  private readonly menu = inject(MenuService);

  readonly load = createEffect(() =>
    this.actions.pipe(
      ofType(MenuActions.loadRequested),
      switchMap(() =>
        this.menu.load().pipe(
          map((items) => MenuActions.loaded({ items })),
          catchError(() => of(MenuActions.loadFailed())),
          takeUntil(this.actions.pipe(ofType(SessionActions.signedOut))),
        ),
      ),
    ),
  );

  /** An administrator may have renamed a view. */
  readonly refresh = createEffect(() =>
    this.actions.pipe(
      ofType(ViewActions.saved),
      withLatestFrom(this.store.select(selectMenuStatus)),
      filter(([{ address }, status]) => address.area === 'system' && status === 'ready'),
      map(() => MenuActions.loadRequested()),
    ),
  );
}
