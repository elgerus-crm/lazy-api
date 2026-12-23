import { makeEnvironmentProviders } from '@angular/core';
import type { EnvironmentProviders } from '@angular/core';

import { provideEffects } from '@ngrx/effects';
import { provideStore } from '@ngrx/store';

import { SessionEffects } from './auth/session.effects';
import { SESSION_FEATURE, sessionReducer } from './auth/session.reducer';
import { ViewEffects } from './view/view.effects';
import { viewReducer } from './view/view.reducer';
import { VIEW_FEATURE } from './view/view.selectors';

/** The central store of the application, with its reducers and effects. */
export function provideAppState(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideStore(
      { [VIEW_FEATURE]: viewReducer, [SESSION_FEATURE]: sessionReducer },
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
    provideEffects(ViewEffects, SessionEffects),
  ]);
}
