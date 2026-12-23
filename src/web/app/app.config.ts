import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import type { ApplicationConfig } from '@angular/core';
import type { ResolveFn, Route, Routes } from '@angular/router';

import { provideIonicAngular } from '@ionic/angular';

import { provideAppState } from './app.state';
import { signInInterceptor } from './auth/sign-in.interceptor';
import { SignInPage } from './auth/sign-in.page';
import { StartPage } from './menu/start.page';
import { confirmUnsavedChanges } from './view/unsaved-changes.guard';
import { ViewPage } from './view/view.page';
import type { ViewArea } from './view/view-key';

const VIEW_ROUTE = {
  component: ViewPage,
  canDeactivate: [confirmUnsavedChanges],
  // A list view has its open record in the query.
  runGuardsAndResolvers: 'paramsOrQueryParamsChange',
} as const satisfies Route;

const BUSINESS: { area: ViewArea } = { area: 'business' };
const SYSTEM: { area: ViewArea } = { area: 'system' };
const MODEL: { area: ResolveFn<ViewArea> } = {
  area: ({ paramMap }) => `model/${paramMap.get('modelId') ?? ''}`,
};

export const routes: Routes = [
  { ...VIEW_ROUTE, path: 'view/:viewId', data: BUSINESS },
  { ...VIEW_ROUTE, path: 'view/:viewId/:entityId', data: BUSINESS },
  { ...VIEW_ROUTE, path: 'system/view/:viewId', data: SYSTEM },
  { ...VIEW_ROUTE, path: 'system/view/:viewId/:entityId', data: SYSTEM },
  { ...VIEW_ROUTE, path: 'model/:modelId/view/:viewId', resolve: MODEL },
  { ...VIEW_ROUTE, path: 'model/:modelId/view/:viewId/:entityId', resolve: MODEL },
  { path: 'sign-in', component: SignInPage },
  { path: '', pathMatch: 'full', component: StartPage },
  { path: '**', redirectTo: '' },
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
