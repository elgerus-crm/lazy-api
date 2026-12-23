import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';

import { provideIonicAngular } from '@ionic/angular';
import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';
import { Store } from '@ngrx/store';

import examples from '../../../../examples/ui-view.json' with { type: 'json' };

import { provideAppState } from '../app.state';
import { ViewPage } from './view.page';
import { initialViewState } from './view.reducer';
import { selectViewState } from './view.selectors';
import type { View, ViewEntity } from './view-api.service';

const URL = '/api/v1/view/account-view/acc_67890';
const RECORDS_URL = '/api/v1/view/account-view/records?offset=0&limit=200';
const EVENTS_URL = `${URL}/events`;
/** Position of the only field in the example that has a rule. */
const CREDIT_LIMIT = 2;
const CREDIT_PROBLEM = { field: 'creditLimit', message: 'only an active account can have credit' };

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
  return getElement().querySelector(`p[role=${role}]`)?.textContent.trim();
}

async function waitFor(predicate: () => boolean): Promise<void> {
  const deadline = performance.now() + 1_000;
  while (!predicate()) {
    if (performance.now() >= deadline) throw new Error('Timed out waiting for the Ionic control');
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  }
}

function type(index: number, value: string): void {
  getInputs()[index]?.dispatchEvent(new CustomEvent('ionInput', { detail: { value } }));
}

function leave(index: number): void {
  getInputs()[index]?.dispatchEvent(new CustomEvent('ionBlur'));
}

function getMessages(): (string | undefined)[] {
  return getInputs().map((input) => input.errorText);
}

/** Answers the requests for the record and for the list with its neighbours. */
async function open(view = createView()): Promise<void> {
  http.expectOne(URL).flush(view);
  await fixture.whenStable();
  http.expectOne(RECORDS_URL).flush(createView());
  await fixture.whenStable();
}

/** After saving, the list is loaded again. */
function answerList(): void {
  http.expectOne(RECORDS_URL).flush(createView());
}

function submit(): void {
  getElement()
    .querySelector('form')
    ?.dispatchEvent(new Event('submit', { cancelable: true }));
}

beforeEach(async () => {
  TestBed.configureTestingModule({
    imports: [ViewPage],
    providers: [
      provideIonicAngular(),
      provideHttpClient(),
      provideHttpClientTesting(),
      provideAppState(),
    ],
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
    await open();

    expect(getInputs().map((input) => [input.label, input.value])).toEqual([
      ['Name', 'Acme Corporation'],
      ['Email', 'contact@example.com'],
      ['Credit limit', '15000.5'],
    ]);
  });

  it('shows a back button in the header', async () => {
    await open();

    const back = getElement().querySelector('ion-back-button') as
      (HTMLElement & { defaultHref?: string }) | null;
    expect(back).not.toBeNull();
    expect(back?.defaultHref).toBe('/');
  });

  it('leaves out hidden controls and disables others as the view says', async () => {
    const view = createView(({ viewItems }) => {
      const controls = Object.values(viewItems).flatMap((item) => Object.values(item.controls));
      controls[0]!.isVisible = false;
      controls[1]!.isDisabled = true;
    });
    await open(view);

    expect(getInputs().map((input) => [input.label, input.disabled])).toEqual([
      ['Email', true],
      ['Credit limit', false],
    ]);
  });

  it('saves only the changed values', async () => {
    await open();

    type(1, 'new@example.com');
    submit();
    const request = http.expectOne({ method: 'PUT', url: URL });
    const sent = (request.request.body as ViewEntity).uiEntityItems[0]?.uiAttributes;
    expect(sent?.map(({ id, value }) => [id, value])).toEqual([['email', 'new@example.com']]);

    request.flush(createView());
    answerList();
    await fixture.whenStable();
    expect(getText('status')).toBe('Saved');
  });

  it('keeps what the user typed when saving fails', async () => {
    await open();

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
    await open();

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
    await open();

    submit();
    submit();
    http.expectOne({ method: 'PUT', url: URL }).flush(createView());
    answerList();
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
    answerList();
    await fixture.whenStable();
    expect(getInputs()).toHaveLength(3);
  });

  it('shows a broken rule when the user leaves the field, until they correct it', async () => {
    await open();
    type(CREDIT_LIMIT, '500');
    http.expectNone(EVENTS_URL);
    leave(CREDIT_LIMIT);
    const request = http.expectOne({ method: 'POST', url: EVENTS_URL });
    expect(request.request.body).toEqual({
      viewItemId: 'view-item-003',
      controlId: 'accountCreditLimitTextBox',
      event: 'blur',
      attributes: [{ id: 'creditLimit', value: '500' }],
    });
    request.flush({ errors: [CREDIT_PROBLEM] });
    await fixture.whenStable();
    expect(getMessages()).toEqual(['', '', CREDIT_PROBLEM.message]);
    // Ionic changes the classes on a later frame, so wait for the actual DOM state.
    await waitFor(() => getInputs()[CREDIT_LIMIT]?.className.includes('ion-invalid') === true);
    expect(getInputs()[CREDIT_LIMIT]?.className).toContain('ion-invalid');
    expect(getText('alert')).toBeUndefined();

    type(CREDIT_LIMIT, '0');
    await fixture.whenStable();
    expect(getMessages()).toEqual(['', '', '']);
  });

  it('sends nothing for a field without a rule', async () => {
    await open();
    type(1, 'new@example.com');
    leave(1);
    http.expectNone(EVENTS_URL);
  });

  it('ignores an answer for values that have changed since', async () => {
    await open();
    leave(CREDIT_LIMIT);
    const request = http.expectOne(EVENTS_URL);
    type(CREDIT_LIMIT, '0');
    request.flush({ errors: [CREDIT_PROBLEM] });
    await fixture.whenStable();
    expect(getMessages()).toEqual(['', '', '']);
  });

  it('checks a message again after a change in another field', async () => {
    await open();
    leave(CREDIT_LIMIT);
    http.expectOne(EVENTS_URL).flush({ errors: [CREDIT_PROBLEM] });
    type(0, 'New name');
    leave(0);
    http.expectOne(EVENTS_URL).flush({ errors: [] });
    await fixture.whenStable();
    expect(getMessages()).toEqual(['', '', '']);
  });

  it('shows problems of other fields only after the user has left them', async () => {
    await open();
    leave(CREDIT_LIMIT);
    http.expectOne(EVENTS_URL).flush({ errors: [{ field: 'email', message: 'is wrong' }] });
    await fixture.whenStable();
    expect(getMessages()).toEqual(['', '', '']);

    leave(1);
    await fixture.whenStable();
    expect(getMessages()).toEqual(['', 'is wrong', '']);
  });

  it('shows nothing when a check fails', async () => {
    await open();
    leave(CREDIT_LIMIT);
    http.expectOne(EVENTS_URL).error(new ProgressEvent('error'));
    await fixture.whenStable();
    expect(getMessages()).toEqual(['', '', '']);
    expect(getText('alert')).toBeUndefined();
  });

  it('shows every problem after saving, also in fields that the user has not left', async () => {
    await open();
    submit();
    const errors = [CREDIT_PROBLEM, { field: 'email', message: 'is wrong' }];
    http
      .expectOne({ method: 'PUT', url: URL })
      .flush({ code: 400, message: 'x', errors }, { status: 400, statusText: 'Bad Request' });
    await fixture.whenStable();
    expect(getMessages()).toEqual(['', 'is wrong', CREDIT_PROBLEM.message]);
    expect(getText('alert')).toBe('Correct the marked fields.');

    type(1, 'new@example.com');
    type(CREDIT_LIMIT, '0');
    await fixture.whenStable();
    expect(getMessages()).toEqual(['', '', '']);
    expect(getText('alert')).toBeUndefined();
  });

  it('shows problems without a visible field below the form', async () => {
    await open();
    submit();
    const errors = [{ message: 'is locked' }, { field: 'status', message: 'is unknown' }];
    http
      .expectOne({ method: 'PUT', url: URL })
      .flush({ code: 400, message: 'x', errors }, { status: 400, statusText: 'Bad Request' });
    await fixture.whenStable();
    expect(getText('alert')).toBe('is locked; is unknown');
  });

  it('cancels loading when the page closes, but not saving', async () => {
    fixture.componentRef.setInput('entityId', 'acc_67891');
    await fixture.whenStable();
    expect(http.expectOne(URL).cancelled).toBe(true);
    http.expectOne('/api/v1/view/account-view/acc_67891').flush(createView());
    await fixture.whenStable();
    answerList();
    await fixture.whenStable();

    submit();
    const save = http.expectOne({ method: 'PUT', url: URL });
    fixture.destroy();
    expect(save.cancelled).toBe(false);
    save.flush(createView());
    answerList();

    const store = TestBed.inject(Store);
    expect(store.selectSignal(selectViewState)()).toEqual(initialViewState);
  });
});
