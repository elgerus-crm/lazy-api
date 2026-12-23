import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';

import { provideIonicAngular } from '@ionic/angular';
import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';

import examples from '../../../../examples/ui-view.json';

import { ViewPage } from './view.page';
import type { View, ViewEntity } from './view-api.service';

const URL = '/api/v1/view/account-view/acc_67890';

let fixture: ComponentFixture<ViewPage>;
let http: HttpTestingController;

function createView(change?: (view: View) => void): View {
  const view = JSON.parse(JSON.stringify(examples[0])) as View;
  change?.(view);
  return view;
}

function getElement(): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function getInputs(): HTMLIonInputElement[] {
  return [...getElement().querySelectorAll('ion-input')];
}

function getText(role: string): string | undefined {
  return getElement().querySelector(`[role=${role}]`)?.textContent.trim();
}

function type(index: number, value: string): void {
  getInputs()[index]?.dispatchEvent(new CustomEvent('ionInput', { detail: { value } }));
}

function submit(): void {
  getElement()
    .querySelector('form')
    ?.dispatchEvent(new Event('submit', { cancelable: true }));
}

beforeEach(async () => {
  TestBed.configureTestingModule({
    imports: [ViewPage],
    providers: [provideIonicAngular(), provideHttpClient(), provideHttpClientTesting()],
  });
  http = TestBed.inject(HttpTestingController);
  fixture = TestBed.createComponent(ViewPage);
  fixture.componentRef.setInput('viewId', 'account-view');
  fixture.componentRef.setInput('entityId', 'acc_67890');
  await fixture.whenStable();
  http.expectOne('/api/v1/auth/me').flush({ id: 'github_1', name: 'The Octocat' });
});

afterEach(() => {
  http.verify();
});

describe('ViewPage', () => {
  it('draws the controls it receives', async () => {
    expect(getText('status')).toBe('Loading...');
    http.expectOne(URL).flush(createView());
    await fixture.whenStable();

    expect(getInputs().map((input) => [input.label, input.value])).toEqual([
      ['Name', 'Acme Corporation'],
      ['Email', 'contact@example.com'],
      ['Credit limit', '15000.5'],
    ]);
  });

  it('leaves out hidden controls and disables others as the view says', async () => {
    const view = createView(({ viewItems }) => {
      const controls = Object.values(viewItems).flatMap((item) => Object.values(item.controls));
      controls[0]!.isVisible = false;
      controls[1]!.isDisabled = true;
    });
    http.expectOne(URL).flush(view);
    await fixture.whenStable();

    expect(getInputs().map((input) => [input.label, input.disabled])).toEqual([
      ['Email', true],
      ['Credit limit', false],
    ]);
  });

  it('saves only the changed values', async () => {
    http.expectOne(URL).flush(createView());
    await fixture.whenStable();

    type(1, 'new@example.com');
    submit();
    const request = http.expectOne({ method: 'PUT', url: URL });
    const sent = (request.request.body as ViewEntity).uiEntityItems[0]?.uiAttributes;
    expect(sent?.map(({ id, value }) => [id, value])).toEqual([['email', 'new@example.com']]);

    request.flush(createView());
    await fixture.whenStable();
    expect(getText('status')).toBe('Saved');
  });

  it('keeps what the user typed when saving fails', async () => {
    http.expectOne(URL).flush(createView());
    await fixture.whenStable();

    type(1, 'no-email');
    submit();
    http
      .expectOne({ method: 'PUT', url: URL })
      .flush({ code: 400, message: 'Invalid email' }, { status: 400, statusText: 'Bad Request' });
    await fixture.whenStable();

    expect(getText('alert')).toBe('Invalid email');
    expect(getInputs()[1]?.value).toBe('no-email');
  });

  it('keeps what the user typed when the session has ended, and offers to sign in', async () => {
    http.expectOne(URL).flush(createView());
    await fixture.whenStable();

    type(1, 'new@example.com');
    submit();
    http
      .expectOne({ method: 'PUT', url: URL })
      .flush({ code: 401, message: 'x' }, { status: 401, statusText: 'Unauthorized' });
    await fixture.whenStable();

    expect(getText('alert')).toContain('Your session has ended.');
    const link = getElement().querySelector('[role=alert] a');
    expect(link?.getAttribute('href')).toBe(
      '/api/v1/auth/login?returnTo=%2Fview%2Faccount-view%2Facc_67890',
    );
    expect(link?.getAttribute('target')).toBe('_blank');
    expect(getInputs()[1]?.value).toBe('new@example.com');
  });

  it('does not send a second request while saving', async () => {
    http.expectOne(URL).flush(createView());
    await fixture.whenStable();

    submit();
    submit();
    http.expectOne({ method: 'PUT', url: URL }).flush(createView());
  });

  it('shows an error when the view cannot be loaded, and can open another one', async () => {
    http
      .expectOne(URL)
      .flush({ code: 404, message: 'View not found' }, { status: 404, statusText: 'Not Found' });
    await fixture.whenStable();
    expect(getText('alert')).toBe('View not found');

    fixture.componentRef.setInput('entityId', 'acc_67891');
    await fixture.whenStable();
    http.expectOne('/api/v1/view/account-view/acc_67891').flush(createView());
    await fixture.whenStable();
    expect(getInputs()).toHaveLength(3);
  });
});
