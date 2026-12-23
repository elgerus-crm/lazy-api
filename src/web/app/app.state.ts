import { makeEnvironmentProviders } from '@angular/core';
import type { EnvironmentProviders } from '@angular/core';

import { provideEffects } from '@ngrx/effects';
import { provideStore } from '@ngrx/store';

import { SessionEffects } from './auth/session.effects';
import { SESSION_FEATURE, sessionReducer } from './auth/session.reducer';
import { LayoutEffects } from './layout/layout.effects';
import { LAYOUT_FEATURE, layoutReducer } from './layout/layout.reducer';
import { MenuEffects } from './menu/menu.effects';
import { MENU_FEATURE, menuReducer } from './menu/menu.reducer';
import { ListEffects } from './view/list.effects';
import { listReducer } from './view/list.reducer';
import { LIST_FEATURE } from './view/list.selectors';
import { ViewEffects } from './view/view.effects';
import { viewReducer } from './view/view.reducer';
import { VIEW_FEATURE } from './view/view.selectors';

/** The central store of the application, with its reducers and effects. */
export function provideAppState(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideStore(
      {
        [VIEW_FEATURE]: viewReducer,
        [LIST_FEATURE]: listReducer,
        [SESSION_FEATURE]: sessionReducer,
        [MENU_FEATURE]: menuReducer,
        [LAYOUT_FEATURE]: layoutReducer,
      },
      {
        // NgRx runs these checks only during development and in tests.
        runtimeChecks: {
          strictStateImmutability: true,
          strictActionImmutability: true,
          strictStateSerializability: true,
          strictActionSerializability: true,
        },
      },
    ),
    provideEffects(ViewEffects, ListEffects, SessionEffects, MenuEffects, LayoutEffects),
  ]);
}
