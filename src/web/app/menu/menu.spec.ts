import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { provideIonicAngular } from '@ionic/angular';
import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';
import { Store } from '@ngrx/store';

import { provideAppState } from '../app.state';
import { SessionActions } from '../auth/session.actions';
import { ViewActions } from '../view/view.actions';
import { MenuComponent } from './menu.component';
import { StartPage } from './start.page';
import type { User } from '../auth/session.service';
import type { View } from '../view/view-api.service';

const MENU = '/api/v1/menu';
const ITEMS: {
  id: string;
  name: string;
  area: string;
  group?: string;
  model?: object;
  recordViewId?: string;
}[] = [
  { id: 'accounts', name: 'Accounts', area: 'business' },
  { id: 'contacts', name: 'Contacts', area: 'business' },
  { id: 'roles', name: 'Roles', area: 'system' },
];

@Component({ template: '' })
class EmptyPage {}

let http: HttpTestingController;
let router: Router;
let store: Store;

beforeEach(() => {
  TestBed.configureTestingModule({
    providers: [
      provideZonelessChangeDetection(),
      provideRouter([{ path: '**', component: EmptyPage }]),
      provideIonicAngular(),
      provideHttpClient(),
      provideHttpClientTesting(),
      provideAppState(),
    ],
  });
  http = TestBed.inject(HttpTestingController);
  router = TestBed.inject(Router);
  store = TestBed.inject<Store<object>>(Store);
});

afterEach(() => {
  http.verify();
});

describe('MenuComponent', () => {
  let fixture: ComponentFixture<MenuComponent>;
  const getLinks = (): HTMLElement[] => [
    ...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('ion-item'),
  ];

  async function signIn(items = ITEMS): Promise<void> {
    store.dispatch(SessionActions.loaded({ user: { id: 'github_1', name: 'A' } as User }));
    await fixture.whenStable();
    http.expectOne(MENU).flush(items);
    await fixture.whenStable();
  }

  beforeEach(async () => {
    fixture = TestBed.createComponent(MenuComponent);
    await fixture.whenStable();
  });

  it('loads once, after the user is known', async () => {
    http.expectNone(MENU);
    await signIn();
    expect(getLinks().map((link) => link.textContent.trim())).toEqual([
      'Accounts',
      'Contacts',
      'Roles',
    ]);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Administration');
    // Every page asks for the user again.
    store.dispatch(SessionActions.loaded({ user: { id: 'github_1', name: 'B' } as User }));
    await fixture.whenStable();
    http.expectNone(MENU);
  });

  it('has no title for system views without any', async () => {
    await signIn(ITEMS.slice(0, 2));
    expect((fixture.nativeElement as HTMLElement).textContent).not.toContain('Administration');
  });

  it('puts views with the same title together', async () => {
    await signIn([
      { ...ITEMS[0]!, group: 'Customers' },
      { id: 'quotes', name: 'Quotes', area: 'business', group: 'Sales' },
      { ...ITEMS[1]!, group: 'Customers' },
      ITEMS[2]!,
    ]);
    const element = fixture.nativeElement as HTMLElement;
    const titles = [...element.querySelectorAll('ion-list-header')];
    expect(titles.map((title) => title.textContent.trim())).toEqual([
      'Customers',
      'Sales',
      'Administration',
    ]);
    expect(getLinks().map((link) => link.textContent.trim())).toEqual([
      'Accounts',
      'Contacts',
      'Quotes',
      'Roles',
    ]);
  });

  it('shows another data model as a tree that can be opened', async () => {
    const model = { id: 'siebel', name: 'Siebel' };
    await signIn([
      ...ITEMS,
      { id: 'party', name: 'Parties', area: 'business', group: 'Base', model },
    ]);
    const getTree = (): HTMLButtonElement =>
      (fixture.nativeElement as HTMLElement).querySelector('button')!;
    const getNames = (): string[] => getLinks().map((link) => link.textContent.trim());
    expect(getTree().textContent.trim()).toBe('Siebel');
    expect(getTree().getAttribute('aria-expanded')).toBe('false');
    expect(getNames()).toEqual(['Accounts', 'Contacts', 'Roles']);

    getTree().click();
    await fixture.whenStable();
    expect(getTree().getAttribute('aria-expanded')).toBe('true');
    expect(getNames()).toEqual(['Accounts', 'Contacts', 'Parties', 'Roles']);
    getLinks()[2]?.click();
    await fixture.whenStable();
    expect(router.url).toBe('/model/siebel/view/party');
    getTree().click();
    await fixture.whenStable();
    expect(getNames()).not.toContain('Parties');
  });

  it('opens the tree of the current page', async () => {
    await router.navigateByUrl('/model/siebel/view/party/1');
    const model = { id: 'siebel', name: 'Siebel' };
    await signIn([{ id: 'party', name: 'Parties', area: 'business', model }]);
    expect(getLinks().map((link) => link.getAttribute('aria-current'))).toEqual(['page']);

    // The menu has no entry for this page.
    await router.navigateByUrl('/model/siebel/view/party-main/1');
    await fixture.whenStable();
    expect(getLinks().map((link) => link.getAttribute('aria-current'))).toEqual([null]);
  });

  it('marks the list while a record is open in a view of its own', async () => {
    await router.navigateByUrl('/view/account/1');
    await signIn([
      { id: 'accounts', name: 'Accounts', area: 'business', recordViewId: 'account' },
      { id: 'account', name: 'Roles', area: 'system' },
    ]);
    expect(getLinks().map((link) => link.getAttribute('aria-current'))).toEqual(['page', null]);
  });

  it('opens a view and marks it, also with an open record', async () => {
    await signIn();
    getLinks()[2]?.click();
    await fixture.whenStable();
    expect(router.url).toBe('/system/view/roles');
    await router.navigateByUrl('/view/contacts?record=1');
    await fixture.whenStable();
    expect(getLinks().map((link) => link.getAttribute('aria-current'))).toEqual([
      null,
      'page',
      null,
    ]);
  });

  it('loads again after a system view was saved, and is empty after signing out', async () => {
    await signIn();
    const save = (area: 'business' | 'system'): void =>
      store.dispatch(
        ViewActions.saved({ address: { area, viewId: 'x', entityId: '1' }, view: {} as View }),
      );
    save('business');
    http.expectNone(MENU);
    save('system');
    http.expectOne(MENU).flush([{ ...ITEMS[0], name: 'Customers' }]);
    await fixture.whenStable();
    expect(getLinks().map((link) => link.textContent.trim())).toEqual(['Customers']);

    store.dispatch(SessionActions.signedOut());
    await fixture.whenStable();
    expect(getLinks()).toEqual([]);
  });
});

describe('StartPage', () => {
  async function start(): Promise<ComponentFixture<StartPage>> {
    const fixture = TestBed.createComponent(StartPage);
    await fixture.whenStable();
    return fixture;
  }
  const getText = (fixture: ComponentFixture<StartPage>): string | undefined =>
    (fixture.nativeElement as HTMLElement).querySelector('[role=status]')?.textContent.trim();

  it('opens the first view', async () => {
    const fixture = await start();
    expect(getText(fixture)).toBe('Loading...');
    http.expectOne(MENU).flush(ITEMS);
    await fixture.whenStable();
    expect(router.url).toBe('/view/accounts');
  });

  it('explains why nothing opens', async () => {
    const empty = await start();
    http.expectOne(MENU).flush([]);
    await empty.whenStable();
    expect(getText(empty)).toContain('There are no pages that you can open');
  });

  it('says when the menu cannot be loaded', async () => {
    const fixture = await start();
    http.expectOne(MENU).flush(null, { status: 500, statusText: 'Error' });
    await fixture.whenStable();
    expect(getText(fixture)).toContain('cannot be loaded');
  });
});
