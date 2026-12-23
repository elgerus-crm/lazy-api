import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import type { ApplicationConfig } from '@angular/core';
import type { Routes } from '@angular/router';

import { provideIonicAngular } from '@ionic/angular';

import { provideAppState } from './app.state';
import { signInInterceptor } from './auth/sign-in.interceptor';
import { SignInPage } from './auth/sign-in.page';
import { ViewPage } from './view/view.page';

const EXAMPLE_VIEW = 'view/account-view/acc_67890';

export const routes: Routes = [
  { path: 'view/:viewId/:entityId', component: ViewPage },
  { path: 'sign-in', component: SignInPage },
  { path: '**', redirectTo: EXAMPLE_VIEW },
];

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([signInInterceptor])),
    provideIonicAngular(),
    provideAppState(),
  ],
};
