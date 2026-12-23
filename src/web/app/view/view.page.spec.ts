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
const OTHER_URL = '/api/v1/view/account-view/acc_67891';
const NEIGHBOURS_URL = `${URL}/neighbours`;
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

/** Answers the requests for the record and for its neighbours. */
async function open(view = createView()): Promise<void> {
  http.expectOne(URL).flush(view);
  await fixture.whenStable();
  http.expectOne(NEIGHBOURS_URL).flush({});
  await fixture.whenStable();
}

/** After saving, the record can have another place in its list. */
function answerNeighbours(url = NEIGHBOURS_URL): void {
  http.expectOne(url).flush({});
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
    answerNeighbours();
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
    answerNeighbours();
  });

  it('shows an error when the view cannot be loaded, and can open another one', async () => {
    http
      .expectOne(URL)
      .flush({ code: 404, message: 'View not found' }, { status: 404, statusText: 'Not Found' });
    await fixture.whenStable();
    expect(getText('alert')).toBe('View not found');

    fixture.componentRef.setInput('entityId', 'acc_67891');
    await fixture.whenStable();
    http.expectOne(OTHER_URL).flush(createView());
    await fixture.whenStable();
    answerNeighbours(`${OTHER_URL}/neighbours`);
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
    http.expectOne(OTHER_URL).flush(createView());
    await fixture.whenStable();
    answerNeighbours(`${OTHER_URL}/neighbours`);
    await fixture.whenStable();

    submit();
    const save = http.expectOne({ method: 'PUT', url: URL });
    fixture.destroy();
    expect(save.cancelled).toBe(false);
    save.flush(createView());

    const store = TestBed.inject(Store);
    expect(store.selectSignal(selectViewState)()).toEqual(initialViewState);
  });
});

describe('a field with many choices', () => {
  const CHOICES_URL = '/api/v1/view/account-view/choices/parentAccountId';
  const getPanel = (): HTMLInputElement | null => getElement().querySelector('[role=combobox]');
  const getField = (): HTMLIonInputElement | undefined =>
    getInputs().find((input) => input.name === 'parentAccountId');
  const getOptions = (): string[] =>
    [...getElement().querySelectorAll('app-search-select-control [role=option]')].map((option) =>
      option.textContent.trim(),
    );

  beforeEach(() => {
    // The test browser has no layout.
    Element.prototype.scrollIntoView = () => undefined;
  });

  /** The field in the example, as if there were more accounts. */
  async function openPanel(): Promise<void> {
    await open(
      createView((view) => {
        const items = Object.values(view.viewItems).filter(({ itemType }) => itemType === 'form');
        const [control] = Object.values(items[0]?.controls ?? {});
        Object.assign(control ?? {}, {
          attributeName: 'parentAccountId',
          controlType: 'select',
          label: 'Parent',
          requiredLevel: undefined,
        });
        const attributes = view.entityObject.account?.uiEntityItems[0]?.uiAttributes ?? [];
        const field = {
          ...attributes[0],
          id: 'parentAccountId',
          value: 'a',
          hasMoreChoices: true,
          choices: [
            { id: 'a', label: 'First' },
            { id: 'b', label: 'Second' },
          ],
        };
        const others = attributes.filter(({ id }) => id !== 'parentAccountId');
        others.push(field as unknown as (typeof attributes)[number]);
        Object.assign(view.entityObject.account?.uiEntityItems[0] ?? {}, { uiAttributes: others });
      }),
    );
    getField()?.click();
    await fixture.whenStable();
  }

  async function search(text: string): Promise<void> {
    const panel = getPanel();
    if (panel === null) throw new Error('There is no search field');
    panel.value = text;
    panel.dispatchEvent(new Event('input'));
    await new Promise((resolve) => setTimeout(resolve, 350));
    await fixture.whenStable();
  }

  async function press(key: string): Promise<void> {
    getPanel()?.dispatchEvent(new KeyboardEvent('keydown', { key, cancelable: true }));
    await fixture.whenStable();
  }

  it('offers the first choices, finds others, and shows the chosen one', async () => {
    await openPanel();
    expect(getField()?.value).toBe('First');
    expect(getOptions()).toEqual(['None', 'First', 'Second']);

    await search('thi');
    const found = { choices: [{ id: 'c', label: 'Third' }], hasMore: false };
    http.expectOne(`${CHOICES_URL}?query=thi`).flush(found);
    await fixture.whenStable();
    expect(getOptions()).toEqual(['Third']);
    await press('Enter');
    expect(getPanel()).toBeNull();
    expect(getField()?.value).toBe('Third');

    submit();
    const request = http.expectOne(URL);
    expect((request.request.body as ViewEntity).uiEntityItems[0]?.uiAttributes).toMatchObject([
      { id: 'parentAccountId', value: 'c' },
    ]);
    request.flush(createView());
    answerNeighbours();
  });

  it('can be used with the keyboard', async () => {
    await openPanel();
    await press('ArrowDown');
    await press('Enter');
    expect(getField()?.value).toBe('Second');
    getField()?.click();
    await fixture.whenStable();
    await press('Escape');
    expect(getPanel()).toBeNull();
    expect(getField()?.value).toBe('Second');
  });

  it('says when nothing is found, and when the search fails', async () => {
    await openPanel();
    const getMessage = (): string | undefined =>
      getElement().querySelector('app-search-select-control [role=status]')?.textContent.trim();
    await search('x');
    http.expectOne(`${CHOICES_URL}?query=x`).flush({ choices: [], hasMore: false });
    await fixture.whenStable();
    expect(getMessage()).toBe('Nothing found.');
    await search('xy');
    http
      .expectOne(`${CHOICES_URL}?query=xy`)
      .flush({}, { status: 500, statusText: 'Internal Server Error' });
    await fixture.whenStable();
    expect(getMessage()).toBe('The search failed. Try again.');
  });
});
