import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { Router } from '@angular/router';

import { provideIonicAngular } from '@ionic/angular';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import { provideAppState } from '../app.state';
import { SessionFacade } from './session.facade';
import { signInInterceptor } from './sign-in.interceptor';
import { SignInPage } from './sign-in.page';
import { toInitials, UserMenuComponent } from './user-menu.component';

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
    expect(element.querySelector('ion-card-title')?.textContent.trim()).toBe('Sign in to lazy-api');
    expect(element.querySelector('ion-card-title')?.textContent.trim()).toBe('Sign in to lazy-api');
    expect(element.querySelector('[role=alert]')?.textContent.trim()).toEqual(message);
    expect(element.querySelector('ion-button')?.href).toBe(
      '/api/v1/auth/login?returnTo=%2Fview%2Fa%2Fb%3Fx%3D1',
    );
  });
});

describe('UserMenuComponent', () => {
  async function createMenu(user: object | null): Promise<ComponentFixture<UserMenuComponent>> {
    const fixture = TestBed.createComponent(UserMenuComponent);
    TestBed.inject(SessionFacade).load();
    http.expectOne('/api/v1/auth/me').flush(user, user === null ? SIGNED_OUT : undefined);
    await fixture.whenStable();
    return fixture;
  }
  const getButtons = (fixture: ComponentFixture<UserMenuComponent>): HTMLButtonElement[] => [
    ...(fixture.nativeElement as HTMLElement).querySelectorAll('button'),
  ];
  const USER = { id: 'github_1', name: 'The Octocat' };

  it('shows the user, and signs out from its panel', async () => {
    const fixture = await createMenu(USER);
    const [toggle] = getButtons(fixture);
    expect(toggle?.textContent).toContain('The Octocat');
    expect(toggle?.textContent).toContain('TO');
    expect(getButtons(fixture)).toHaveLength(1);

    toggle?.click();
    await fixture.whenStable();
    expect(toggle?.getAttribute('aria-expanded')).toBe('true');
    getButtons(fixture)[1]?.click();
    http.expectOne({ method: 'POST', url: '/api/v1/auth/logout' }).flush(null, {
      status: 204,
      statusText: 'No Content',
    });
    await fixture.whenStable();
    expect(navigate).toHaveBeenCalledWith(['/sign-in']);
  });

  it('closes the panel with Escape, and with a click elsewhere', async () => {
    const fixture = await createMenu(USER);
    document.body.append(fixture.nativeElement as HTMLElement);
    const [toggle] = getButtons(fixture);
    const closings = [
      (): unknown =>
        getButtons(fixture)[1]?.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
        ),
      (): unknown => document.body.click(),
    ];
    for (const close of closings) {
      toggle?.click();
      await fixture.whenStable();
      expect(getButtons(fixture)).toHaveLength(2);
      close();
      await fixture.whenStable();
      expect(getButtons(fixture)).toHaveLength(1);
      expect(document.activeElement).toBe(toggle);
    }
  });

  it('switches between the compact and the roomy layout', async () => {
    const fixture = await createMenu(USER);
    getButtons(fixture)[0]?.click();
    await fixture.whenStable();
    const layoutSwitch = (fixture.nativeElement as HTMLElement).querySelector('ion-toggle');
    expect(layoutSwitch?.checked).toBe(true);
    layoutSwitch?.dispatchEvent(new CustomEvent('ionChange', { detail: { checked: false } }));
    await fixture.whenStable();
    expect(layoutSwitch?.checked).toBe(false);
    expect(document.documentElement.dataset['density']).toBe('roomy');
    localStorage.clear();
  });

  it('says when signing out fails, and shows nothing without a user', async () => {
    const fixture = await createMenu(USER);
    getButtons(fixture)[0]?.click();
    await fixture.whenStable();
    getButtons(fixture)[1]?.click();
    http
      .expectOne('/api/v1/auth/logout')
      .flush(null, { status: 500, statusText: 'Internal Server Error' });
    await fixture.whenStable();
    expect(getButtons(fixture)[1]?.textContent).toContain('Sign out failed');

    const signedOut = await createMenu(null);
    expect((signedOut.nativeElement as HTMLElement).textContent.trim()).toBe('');
  });

  it.each([
    ['The Octocat', 'TO'],
    ['Alexandria van Dyk Montgomery', 'AM'],
    ['admin', 'AD'],
    ['', ''],
  ])('stands for "%s" with "%s"', (name, initials) => {
    expect(toInitials(name)).toBe(initials);
  });
});
