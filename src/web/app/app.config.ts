import { provideHttpClient } from '@angular/common/http';
import { provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import type { ApplicationConfig } from '@angular/core';
import type { Routes } from '@angular/router';

import { provideIonicAngular } from '@ionic/angular';

import { ViewPage } from './view/view.page';

const EXAMPLE_VIEW = 'view/account-view/acc_67890';

export const routes: Routes = [
  { path: 'view/:viewId/:entityId', component: ViewPage },
  { path: '**', redirectTo: EXAMPLE_VIEW },
];

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(),
    provideIonicAngular(),
  ],
};
