import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { provideIonicAngular } from '@ionic/angular';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import { provideAppState } from '../app.state';
import { signInInterceptor } from './sign-in.interceptor';
import { SignInPage } from './sign-in.page';
import { UserMenuComponent } from './user-menu.component';

const SIGNED_OUT = { status: 401, statusText: 'Unauthorized' };

let http: HttpTestingController;
let navigate: jest.Spied<Router['navigate']>;

beforeEach(() => {
  TestBed.configureTestingModule({
    providers: [
      provideIonicAngular(),
      provideHttpClient(withInterceptors([signInInterceptor])),
      provideHttpClientTesting(),
      provideAppState(),
    ],
  });
  http = TestBed.inject(HttpTestingController);
  const router = TestBed.inject(Router);
  navigate = jest.spyOn(router, 'navigate').mockResolvedValue(true);
  jest.spyOn(router, 'url', 'get').mockReturnValue('/view/a/b');
});

describe('signInInterceptor', () => {
  function fail(method: string, status: number): void {
    TestBed.inject(HttpClient)
      .request(method, '/api/x')
      .subscribe({ error: () => undefined });
    http.expectOne('/api/x').flush(null, { status, statusText: 'Error' });
  }

  it('opens the sign-in page when loading needs a session', () => {
    fail('GET', 401);
    expect(navigate).toHaveBeenCalledWith(['/sign-in'], { queryParams: { returnTo: '/view/a/b' } });
  });

  it('stays on the page for a failed save and for other errors', () => {
    fail('PUT', 401);
    fail('GET', 404);
    expect(navigate).not.toHaveBeenCalled();
  });
});

describe('SignInPage', () => {
  it.each([
    [undefined, undefined],
    ['cancelled', 'The sign-in was cancelled.'],
    ['not_allowed', expect.stringContaining('may not use the application')],
    ['something-else', 'The sign-in did not succeed. Try again.'],
  ])('explains the error %s', async (error, message) => {
    const fixture = TestBed.createComponent(SignInPage);
    fixture.componentRef.setInput('error', error);
    fixture.componentRef.setInput('returnTo', '/view/a/b?x=1');
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('[role=alert]')?.textContent.trim()).toEqual(message);
    expect(element.querySelector('ion-button')?.href).toBe(
      '/api/v1/auth/login?returnTo=%2Fview%2Fa%2Fb%3Fx%3D1',
    );
  });
});

describe('UserMenuComponent', () => {
  it('shows the user and signs out', async () => {
    const fixture = TestBed.createComponent(UserMenuComponent);
    const element = fixture.nativeElement as HTMLElement;
    http.expectOne('/api/v1/auth/me').flush({ id: 'github_1', name: 'The Octocat' });
    await fixture.whenStable();
    expect(element.textContent).toContain('The Octocat');

    element.querySelector('ion-button')?.click();
    http.expectOne({ method: 'POST', url: '/api/v1/auth/logout' }).flush(null, {
      status: 204,
      statusText: 'No Content',
    });
    await fixture.whenStable();
    expect(navigate).toHaveBeenCalledWith(['/sign-in']);
  });

  it('says when signing out fails, and shows nothing without a user', async () => {
    const fixture = TestBed.createComponent(UserMenuComponent);
    const element = fixture.nativeElement as HTMLElement;
    http.expectOne('/api/v1/auth/me').flush({ id: 'github_1', name: 'The Octocat' });
    await fixture.whenStable();
    element.querySelector('ion-button')?.click();
    http
      .expectOne('/api/v1/auth/logout')
      .flush(null, { status: 500, statusText: 'Internal Server Error' });
    await fixture.whenStable();
    expect(element.textContent).toContain('Sign out failed');

    const signedOut = TestBed.createComponent(UserMenuComponent);
    http.expectOne('/api/v1/auth/me').flush(null, SIGNED_OUT);
    await signedOut.whenStable();
    expect((signedOut.nativeElement as HTMLElement).textContent.trim()).toBe('');
  });
});
