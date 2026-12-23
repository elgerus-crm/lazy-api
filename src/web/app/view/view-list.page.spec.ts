import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { provideIonicAngular } from '@ionic/angular';
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { Store } from '@ngrx/store';

import { routes } from '../app.config';
import { provideAppState } from '../app.state';
import { MenuActions } from '../menu/menu.actions';
import type { MenuItem } from '../menu/menu.service';
import { ListActions } from './list.actions';
import { UiViewFacade } from './ui-view.facade';
import type { View, ViewEntity } from './view-api.service';

const LIST = '/api/v1/view/contacts';
const ACCOUNTS = [
  { id: 'a1', label: 'Acme' },
  { id: 'a2', label: 'Studio' },
];
const NAMES: Record<string, string> = { c1: 'Alex', c2: 'Jamie', c3: 'Taylor' };

let harness: RouterTestingHarness;
let http: HttpTestingController;

/** A view that exists only as data, as if someone had added rows to the tables. */
function createView(ids: string[], viewType: 'list' | 'main', total?: number): View {
  const entity = (id: string): object => ({ id, name: NAMES[id] ?? '' });
  const controls = {
    name: {
      ...entity('name'),
      attributeName: 'name',
      label: 'Name',
      controlType: 'text',
      valueType: 'string',
      isSortable: true,
    },
    account: { id: 'account', attributeName: 'account', label: 'Account', controlType: 'select' },
    main: {
      id: 'main',
      attributeName: 'main',
      label: 'Main',
      controlType: 'toggle',
      valueType: 'boolean',
      isSortable: true,
    },
  };
  const form = { id: 'form', name: 'Form', itemType: 'form', slotNumber: 2, controls };
  const grid = { id: 'grid', name: 'Contacts', itemType: 'list', slotNumber: 1, controls };
  const attribute = (id: string, value: string, more = {}): object => ({
    id,
    value,
    type: 'string',
    businessLogic: [],
    ...more,
  });
  return {
    id: 'contacts',
    name: 'Contacts',
    viewType,
    canCreate: true,
    slots: [
      { slotNumber: 1, row: 1, column: 1, columnSpan: 12 },
      { slotNumber: 2, row: 2, column: 1, columnSpan: 6 },
    ],
    viewItems: viewType === 'list' ? { grid, form } : { form },
    entityObject: {
      contact: {
        ...entity(ids[0] ?? ''),
        total,
        uiEntityItems: ids.map((id) => ({
          ...entity(id),
          uiAttributes: [
            attribute('name', NAMES[id] ?? ''),
            attribute('account', id === '' ? '' : 'a1', { choices: ACCOUNTS }),
            attribute('main', String(id === 'c1'), { type: 'boolean' }),
          ],
        })),
      },
    },
  } as unknown as View;
}

const getElement = (): HTMLElement => harness.fixture.nativeElement as HTMLElement;
const getUrl = (): string => TestBed.inject(Router).url;

function getRows(): string[][] {
  return [...getElement().querySelectorAll('tbody tr')].map((row) =>
    [...row.children].map((cell) => cell.textContent.trim()),
  );
}

async function click(text: string): Promise<void> {
  const buttons = [...getElement().querySelectorAll<HTMLElement>('button, ion-button')];
  const button = buttons.find((candidate) => getLabel(candidate) === text);
  if (button === undefined) throw new Error(`There is no button ${text}`);
  button.click();
  await harness.fixture.whenStable();
}

/** Text of a button, or its tooltip if it shows only a picture. */
function getLabel(button: Element): string | undefined {
  return button.getAttribute('title') ?? button.textContent.trim();
}

function isDisabled(text: string): boolean | undefined {
  const buttons = [...getElement().querySelectorAll('ion-button')];
  return buttons.find((candidate) => getLabel(candidate) === text)?.disabled;
}

async function answer(url: string, view: View): Promise<void> {
  http.expectOne(url).flush(view);
  await harness.fixture.whenStable();
}

async function open(url: string): Promise<void> {
  // The page asks for its data before the navigation ends.
  await harness.navigateByUrl(url);
  await harness.fixture.whenStable();
  http.expectOne('/api/v1/auth/me').flush({ id: 'github_1', name: 'The Octocat' });
}

/** The list opens its first record, which has the form on the same page. */
async function answerFirst(url = `${LIST}/c1`, view = createView(['c1'], 'list')): Promise<void> {
  await answer(url, view);
}

/** The records before and after one of the three contacts. */
async function answerNeighbours(id: string, list = LIST, parameters = ''): Promise<void> {
  const ids = Object.keys(NAMES);
  const index = ids.indexOf(id);
  const neighbours = { previousId: ids[index - 1], nextId: ids[index + 1] };
  http.expectOne(`${list}/${id}/neighbours${parameters}`).flush(neighbours);
  await harness.fixture.whenStable();
}

/** Names of the selected rows; there should never be more than one in a list. */
function getSelected(): (string | undefined)[] {
  return [...getElement().querySelectorAll('tr[aria-current=true]')].map((row) =>
    row.children[0]?.textContent.trim(),
  );
}

async function clickRow(name: string): Promise<void> {
  const rows = [...getElement().querySelectorAll('tbody tr')];
  const row = rows.find(({ children }) => children[0]?.textContent.trim() === name);
  // Not the name, but another cell.
  row?.querySelector('td')?.click();
  await harness.fixture.whenStable();
}

async function press(key: string): Promise<void> {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  document.activeElement?.dispatchEvent(event);
  await harness.fixture.whenStable();
}

async function typeName(value: string): Promise<void> {
  getElement()
    .querySelector('ion-input')
    ?.dispatchEvent(new CustomEvent('ionInput', { detail: { value } }));
  await harness.fixture.whenStable();
}

async function submit(): Promise<void> {
  const event = new Event('submit', { cancelable: true });
  getElement().querySelector('form')?.dispatchEvent(event);
  await harness.fixture.whenStable();
}

beforeEach(async () => {
  TestBed.configureTestingModule({
    providers: [
      provideZonelessChangeDetection(),
      provideRouter(routes, withComponentInputBinding()),
      provideIonicAngular(),
      provideHttpClient(),
      provideHttpClientTesting(),
      provideAppState(),
    ],
  });
  http = TestBed.inject(HttpTestingController);
  harness = await RouterTestingHarness.create();
});

afterEach(() => {
  http.verify();
  jest.restoreAllMocks();
});

describe('a list view', () => {
  const FIRST_PAGE = `${LIST}/records?offset=0&limit=50`;

  it('shows the records with the names of their choices', async () => {
    await open('/view/contacts');
    await answer(FIRST_PAGE, createView(['c1', 'c2'], 'list', 2));
    expect(getRows()).toEqual([
      ['Alex', 'Acme', 'Yes'],
      ['Jamie', 'Acme', 'No'],
    ]);
    expect(getSelected()).toEqual(['Alex']);
    expect(getUrl()).toBe('/view/contacts?record=c1');
    await answerFirst();
    expect(getElement().querySelector('h2')?.textContent).toBe('Alex');
    // Otherwise the page would jump down to the form.
    expect(document.activeElement?.tagName).not.toBe('H2');
  });

  it('keeps the list while a record opens, and shows new names after saving', async () => {
    await open('/view/contacts');
    await answer(FIRST_PAGE, createView(['c1', 'c2'], 'list', 2));
    await answerFirst();
    await click('Jamie');
    expect(getUrl()).toBe('/view/contacts?record=c2');
    expect(getRows()).toHaveLength(2);
    await answer(`${LIST}/c2`, createView(['c2'], 'list'));
    expect(getElement().querySelector('h2')?.textContent).toBe('Jamie');
    expect(getSelected()).toEqual(['Jamie']);

    await typeName('Jim');
    await submit();
    http.expectOne({ method: 'PUT', url: `${LIST}/c2` }).flush(createView(['c2'], 'list'));
    await answer(FIRST_PAGE, createView(['c1', 'c3'], 'list', 2));
    expect(getRows().map(([name]) => name)).toEqual(['Alex', 'Taylor']);
  });

  it('turns pages', async () => {
    await open('/view/contacts');
    await answer(FIRST_PAGE, createView(['c1'], 'list', 120));
    await answerFirst();
    await click('Next page');
    await answer(`${LIST}/records?offset=50&limit=50`, createView(['c2'], 'list', 120));
    expect(getRows().map(([name]) => name)).toEqual(['Jamie']);
    expect(isDisabled('Previous page')).toBe(false);
    // The open record stays the selected one.
    expect(getSelected()).toEqual([]);
    expect(getUrl()).toBe('/view/contacts?record=c1');
  });

  it('creates a record and opens it', async () => {
    await open('/view/contacts');
    await answer(FIRST_PAGE, createView(['c1'], 'list', 1));
    await answerFirst();
    await click('New');
    expect(getUrl()).toBe('/view/contacts?record=new');
    expect(getSelected()).toEqual([]);
    await answer(LIST, createView([''], 'list'));
    expect(getElement().querySelector('h2')?.textContent).toBe('New record');

    await typeName('Jamie');
    await submit();
    const request = http.expectOne({ method: 'POST', url: LIST });
    const { uiEntityItems } = request.request.body as ViewEntity;
    expect(request.request.body).not.toHaveProperty('id');
    expect(uiEntityItems[0]?.uiAttributes.map(({ id, value }) => [id, value])).toEqual([
      ['name', 'Jamie'],
      ['main', 'false'],
    ]);
    request.flush(createView(['c2'], 'list'));
    await answer(FIRST_PAGE, createView(['c1', 'c2'], 'list', 2));
    expect(getUrl()).toBe('/view/contacts?record=c2');
    expect(getElement().querySelector('p[role=status]')?.textContent.trim()).toBe('Saved');
    expect(getSelected()).toEqual(['Jamie']);
  });

  it('asks before changes are lost', async () => {
    const confirm = jest.spyOn(window, 'confirm').mockReturnValue(false);
    await open('/view/contacts?record=c1');
    http.expectOne(FIRST_PAGE).flush(createView(['c1', 'c2'], 'list', 2));
    await answer(`${LIST}/c1`, createView(['c1'], 'list'));
    await typeName('Other');
    await click('Jamie');
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(getUrl()).toBe('/view/contacts?record=c1');

    confirm.mockReturnValue(true);
    await click('Jamie');
    expect(getUrl()).toBe('/view/contacts?record=c2');
    await answer(`${LIST}/c2`, createView(['c2'], 'list'));
  });

  it('moves a record from the path to the query', async () => {
    await open('/view/contacts/c1');
    await answer(`${LIST}/c1`, createView(['c1'], 'list'));
    expect(getUrl()).toBe('/view/contacts?record=c1');
    // The other address has a page of its own, which loads its data.
    http.expectOne('/api/v1/auth/me').flush({ id: 'github_1', name: 'The Octocat' });
    await answer(FIRST_PAGE, createView(['c1'], 'list', 1));
    await answer(`${LIST}/c1`, createView(['c1'], 'list'));
    expect(getElement().querySelector('h2')?.textContent).toBe('Alex');
  });

  it('opens rows and new records in another view, if the list names one', async () => {
    const createList = (): View => {
      const view = createView(['c1'], 'list', 1);
      const { grid } = view.viewItems;
      return { ...view, viewItems: { grid: { ...grid, openView: 'person' } } } as View;
    };
    await open('/view/contacts');
    await answer(FIRST_PAGE, createList());
    await click('Alex');
    expect(getUrl()).toBe('/view/person/c1');
    http.match(() => true);

    await open('/view/contacts');
    http.match(FIRST_PAGE).forEach((request) => request.flush(createList()));
    await harness.fixture.whenStable();
    await click('New');
    expect(getUrl()).toBe('/view/person/new');
    http.match(() => true);
  });

  it('shows why the list cannot be loaded', async () => {
    await open('/view/contacts');
    const error = { status: 403, statusText: 'Forbidden' };
    http.expectOne(FIRST_PAGE).flush({ message: 'Not allowed' }, error);
    await harness.fixture.whenStable();
    expect(getElement().querySelector('p[role=alert]')?.textContent.trim()).toBe('Not allowed');
  });
});

describe('selecting rows', () => {
  const FIRST_PAGE = `${LIST}/records?offset=0&limit=50`;

  /** A list whose records open in another view. */
  function createOtherList(ids: string[], total = ids.length): View {
    const view = createView(ids, 'list', total);
    const { grid } = view.viewItems;
    return { ...view, viewItems: { grid: { ...grid, openView: 'person' } } } as View;
  }

  async function openOtherList(): Promise<void> {
    await open('/view/contacts');
    await answer(FIRST_PAGE, createOtherList(['c1', 'c2', 'c3'], 120));
  }

  it('selects the first row without opening it, and another one with a click', async () => {
    await openOtherList();
    expect(getSelected()).toEqual(['Alex']);
    await clickRow('Taylor');
    expect(getSelected()).toEqual(['Taylor']);
    expect(getUrl()).toBe('/view/contacts');
  });

  it('keeps the selection when the user turns pages and comes back', async () => {
    await openOtherList();
    await clickRow('Jamie');
    await click('Next page');
    await answer(`${LIST}/records?offset=50&limit=50`, createOtherList(['c4'], 120));
    expect(getSelected()).toEqual([]);
    await click('Previous page');
    await answer(FIRST_PAGE, createOtherList(['c1', 'c2'], 120));
    expect(getSelected()).toEqual(['Jamie']);

    await click('Jamie');
    expect(getUrl()).toBe('/view/person/c2');
    const person = { ...createView(['c2'], 'main'), id: 'person' };
    http.match(() => true).forEach((request) => request.flush(person));
    await harness.fixture.whenStable();
    http.match(() => true);

    await open('/view/contacts');
    await answer(FIRST_PAGE, createOtherList(['c1', 'c2'], 120));
    expect(getSelected()).toEqual(['Jamie']);
  });

  it('selects the first row again if the last selected one is gone', async () => {
    await openOtherList();
    await clickRow('Taylor');
    // The page stays, and only its address changes.
    await harness.navigateByUrl('/view/other');
    http.match(() => true);
    await harness.navigateByUrl('/view/contacts');
    await harness.fixture.whenStable();
    await answer(FIRST_PAGE, createOtherList(['c1', 'c2']));
    expect(getSelected()).toEqual(['Alex']);
  });

  it('selects the row whose name opens a record, with one event', async () => {
    await openOtherList();
    const dispatch = jest.spyOn(TestBed.inject<Store<object>>(Store), 'dispatch');
    await click('Jamie');
    const events = dispatch.mock.calls.map(([action]) => action as unknown);
    expect(events).toContainEqual(
      ListActions.recordSelected({
        list: { area: 'business', viewId: 'contacts' },
        recordId: 'c2',
      }),
    );
    const isSelection = (event: unknown): boolean =>
      (event as { type: string }).type === ListActions.recordSelected.type;
    expect(events.filter(isSelection)).toHaveLength(1);
    http.match(() => true);
  });

  it('works with the keyboard', async () => {
    document.body.append(harness.fixture.nativeElement as HTMLElement);
    await openOtherList();
    const stops = getElement().querySelectorAll<HTMLElement>('tr[tabindex="0"]');
    expect(stops).toHaveLength(1);
    stops[0]?.focus();
    await press('ArrowDown');
    await press('ArrowDown');
    await press('ArrowDown');
    expect(getSelected()).toEqual(['Alex']);
    await press('Enter');
    expect(getSelected()).toEqual(['Taylor']);
    await press('ArrowUp');
    await press(' ');
    expect(getSelected()).toEqual(['Jamie']);
  });

  it('shows the form of the clicked row, unless changes would be lost', async () => {
    document.body.append(harness.fixture.nativeElement as HTMLElement);
    const confirm = jest.spyOn(window, 'confirm').mockReturnValue(false);
    await open('/view/contacts');
    await answer(FIRST_PAGE, createView(['c1', 'c2'], 'list', 2));
    await answerFirst();
    await typeName('Other');
    await clickRow('Jamie');
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(getSelected()).toEqual(['Alex']);

    confirm.mockReturnValue(true);
    await clickRow('Jamie');
    expect(getSelected()).toEqual(['Jamie']);
    await answer(`${LIST}/c2`, createView(['c2'], 'list'));
    expect(document.activeElement?.textContent).toBe('Jamie');

    // The click does not count for another list, which uses the same page.
    await harness.navigateByUrl('/view/others');
    const others = { ...createView(['c3'], 'list', 1), id: 'others' };
    await answer('/api/v1/view/others/records?offset=0&limit=50', others);
    await answer('/api/v1/view/others/c3', { ...createView(['c3'], 'list'), id: 'others' });
    expect(getElement().querySelector('h2')?.textContent).toBe('Taylor');
    expect(document.activeElement?.tagName).not.toBe('H2');
  });

  it('has nothing to select in an empty list', async () => {
    await open('/view/contacts');
    await answer(FIRST_PAGE, createView([], 'list', 0));
    expect(getUrl()).toBe('/view/contacts');
    expect(getElement().textContent).toContain('Choose a record, or create a new one.');
  });
});

describe('a view of system tables', () => {
  const SYSTEM = '/api/v1/system/view/contacts';
  const RECORDS = `${SYSTEM}/records?offset=0&limit=50`;

  it('uses its own addresses to list, open, save and create', async () => {
    await open('/system/view/contacts');
    await answer(RECORDS, createView(['c1', 'c2'], 'list', 2));
    await answerFirst(`${SYSTEM}/c1`);
    await click('Jamie');
    expect(getUrl()).toBe('/system/view/contacts?record=c2');
    await answer(`${SYSTEM}/c2`, createView(['c2'], 'list'));
    await typeName('Jim');
    await submit();
    http.expectOne({ method: 'PUT', url: `${SYSTEM}/c2` }).flush(createView(['c2'], 'list'));
    await answer(RECORDS, createView(['c1', 'c2'], 'list', 2));

    await click('New');
    expect(getUrl()).toBe('/system/view/contacts?record=new');
    await answer(SYSTEM, createView([''], 'list'));
    await typeName('Taylor');
    await submit();
    http.expectOne({ method: 'POST', url: SYSTEM }).flush(createView(['c3'], 'list'));
    await answer(RECORDS, createView(['c1', 'c2', 'c3'], 'list', 3));
    expect(getUrl()).toBe('/system/view/contacts?record=c3');
  });

  it('saves the description of the screens only with a click on its own button', async () => {
    const metadata = (ids: string[], total?: number): View => ({
      ...createView(ids, 'list', total),
      isMetadata: true,
    });
    await open('/system/view/contacts');
    await answer(RECORDS, metadata(['c1'], 1));
    await answerFirst(`${SYSTEM}/c1`, metadata(['c1']));
    expect(isDisabled('Save')).toBeUndefined();
    await typeName('Jim');
    // The enter key in a field submits the form.
    await submit();
    http.expectNone({ method: 'PUT' });

    await click('Save metadata');
    const saved = http.expectOne({ method: 'PUT', url: '/api/v1/metadata/contacts/c1' });
    expect(saved.request.body).toMatchObject({ id: 'c1' });
    saved.flush(metadata(['c1']));
    await answer(RECORDS, metadata(['c1'], 1));

    await click('New');
    await answer(SYSTEM, metadata(['']));
    await typeName('Taylor');
    await click('Save metadata');
    http.expectOne({ method: 'POST', url: '/api/v1/metadata/contacts' }).flush(metadata(['c3']));
    await answer(RECORDS, metadata(['c1', 'c3'], 2));
  });

  it('has no button for new records if they could not be saved', async () => {
    await open('/system/view/contacts');
    await answer(RECORDS, { ...createView([], 'list', 0), canCreate: false });
    expect(isDisabled('New')).toBeUndefined();
    expect(getElement().textContent).toContain('Choose a record.');
  });

  it('shows only a message to other users', async () => {
    await open('/system/view/contacts');
    const error = { status: 403, statusText: 'Forbidden' };
    http.expectOne(RECORDS).flush({ message: 'Ask an administrator' }, error);
    await harness.fixture.whenStable();
    expect(getElement().querySelector('p[role=alert]')?.textContent.trim()).toBe(
      'Ask an administrator',
    );
    expect(isDisabled('New')).toBeUndefined();
    expect(getRows()).toEqual([]);
    expect(getElement().textContent).not.toContain('There are no records yet.');
  });
});

describe('linked records', () => {
  const ACCOUNT = '/api/v1/view/contacts/c1';

  /** The view of one record with two linked lists; only the rows of the first can be opened. */
  function createLinkedView(id = 'c1', total = 2): View {
    const view = createView([id], 'main');
    const { form } = view.viewItems;
    const people = createView(['c2', 'c3'], 'main').entityObject.contact;
    const places = createView(['c2'], 'main').entityObject.contact;
    const list = { ...form, itemType: 'list' };
    return {
      ...view,
      viewItems: {
        form,
        people: { ...list, id: 'people', name: 'People', objectItem: 'p', openView: 'person' },
        places: { ...list, id: 'places', name: 'Places', objectItem: 'q' },
      },
      entityObject: { ...view.entityObject, p: { ...people, total }, q: { ...places, total: 1 } },
    } as unknown as View;
  }

  async function openAccount(view: View): Promise<void> {
    await open('/view/contacts/c1');
    await answer(ACCOUNT, view);
    await answerNeighbours('c1');
  }

  it('shows each list with its title, and links only where a view exists', async () => {
    await openAccount(createLinkedView());
    const tables = [...getElement().querySelectorAll('table')];
    expect(tables.map((table) => table.caption?.textContent.trim())).toEqual(['People', 'Places']);
    expect(tables.map((table) => table.querySelectorAll('tbody button').length)).toEqual([2, 0]);
    expect(getRows().map(([name]) => name)).toEqual(['Jamie', 'Taylor', 'Jamie']);
    // Only the record of the page can be edited.
    expect(getElement().querySelectorAll('ion-input')).toHaveLength(1);
    expect(getElement().textContent).not.toContain('Next page');
  });

  it('selects a row in each list, by itself and with a click', async () => {
    await openAccount(createLinkedView());
    expect(getSelected()).toEqual(['Jamie', 'Jamie']);
    await clickRow('Taylor');
    expect(getSelected()).toEqual(['Taylor', 'Jamie']);
    expect(getUrl()).toBe('/view/contacts/c1');
  });

  /** What the server sends for one page of a linked list. */
  function createPage(ids: string[], total: number): ViewEntity {
    const { contact } = createView(ids, 'main', total).entityObject;
    if (contact === undefined) throw new Error('There is no contact');
    return contact;
  }

  it('turns the pages of one list, without losing what the user typed', async () => {
    await openAccount(createLinkedView('c1', 51));
    expect(getElement().textContent).toContain('1–2 of 51');
    await typeName('Other');
    await click('Next page');
    http.expectOne(`${ACCOUNT}/linked/people?offset=50&limit=50`).flush(createPage(['c1'], 51));
    await harness.fixture.whenStable();
    expect(getRows().map(([name]) => name)).toEqual(['Alex', 'Jamie']);
    expect(getSelected()).toEqual(['Alex', 'Jamie']);
    expect(getElement().textContent).toContain('51–51 of 51');
    expect(getElement().querySelector('ion-input')?.value).toBe('Other');
  });

  /** The view as it is where users can add and link records. */
  function createChangeableView(): View {
    const view = createLinkedView();
    const { form, people, places } = view.viewItems;
    return {
      ...view,
      viewItems: {
        form,
        people: { ...people, parentField: 'account' },
        places: { ...places, canLink: true },
      },
    } as unknown as View;
  }

  it('creates a record that belongs to the open one', async () => {
    await openAccount(createChangeableView());
    await click('Add');
    expect(getUrl()).toBe('/view/person/new?parentField=account&parentId=c1');
    const empty = createView([''], 'main');
    const attributes = empty.entityObject.contact?.uiEntityItems[0]?.uiAttributes ?? [];
    Object.assign(attributes[1] ?? {}, { value: 'a2' });
    const url = '/api/v1/view/person';
    await answer(`${url}?parentField=account&parentId=c1`, { ...empty, id: 'person' });
    await typeName('Robin');
    await click('Save');
    const request = http.expectOne({ method: 'POST', url });
    // Also the values that the user did not enter.
    expect((request.request.body as ViewEntity).uiEntityItems[0]?.uiAttributes).toMatchObject([
      { id: 'name', value: 'Robin' },
      { id: 'account', value: 'a2' },
      { id: 'main', value: 'false' },
    ]);
    request.flush({ ...createView(['c3'], 'main'), id: 'person' });
    await harness.fixture.whenStable();
    expect(getUrl()).toBe('/view/person/c3');
    http.match(() => true);
  });

  it('links and unlinks existing records', async () => {
    await openAccount(createChangeableView());
    await click('Link');
    await new Promise((resolve) => setTimeout(resolve, 350));
    http
      .expectOne(`${ACCOUNT}/linked/places/candidates?query=`)
      .flush({ choices: [{ id: 'c3', label: 'Taylor' }], hasMore: false });
    await harness.fixture.whenStable();
    getElement().querySelector<HTMLElement>('app-choice-panel [role=option]')?.click();
    await harness.fixture.whenStable();
    expect(getElement().querySelector('app-choice-panel')).toBeNull();
    const linked = http.expectOne({ method: 'POST', url: `${ACCOUNT}/linked/places` });
    expect(linked.request.body).toEqual({ id: 'c3' });
    linked.flush(null, { status: 204, statusText: 'No Content' });
    const page = `${ACCOUNT}/linked/places?offset=0&limit=50`;
    http.expectOne(page).flush(createPage(['c2', 'c3'], 2));
    await harness.fixture.whenStable();
    expect(getRows().map(([name]) => name)).toEqual(['Jamie', 'Taylor', 'Jamie', 'Taylor']);

    await click('Unlink');
    http
      .expectOne({ method: 'DELETE', url: `${ACCOUNT}/linked/places/c2` })
      .flush(null, { status: 204, statusText: 'No Content' });
    http.expectOne(page).flush(createPage(['c3'], 1));
    await harness.fixture.whenStable();
    expect(getRows().map(([name]) => name)).toEqual(['Jamie', 'Taylor', 'Taylor']);
  });

  it('shows why a link was refused', async () => {
    await openAccount(createChangeableView());
    await click('Unlink');
    http
      .expectOne({ method: 'DELETE', url: `${ACCOUNT}/linked/places/c2` })
      .flush({ message: 'It is not linked' }, { status: 404, statusText: 'Not Found' });
    await harness.fixture.whenStable();
    expect(getElement().querySelector('[role=alert]')?.textContent).toContain('It is not linked');
    expect(getRows()).toHaveLength(3);
  });

  it('opens a record in its own view, and asks before changes are lost', async () => {
    const confirm = jest.spyOn(window, 'confirm').mockReturnValue(false);
    await openAccount(createLinkedView());
    await typeName('Other');
    await click('Taylor');
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(getUrl()).toBe('/view/contacts/c1');

    confirm.mockReturnValue(true);
    await click('Taylor');
    expect(getUrl()).toBe('/view/person/c3');
    http.expectOne('/api/v1/view/person/c3').flush({ ...createView(['c3'], 'main'), id: 'person' });
    await harness.fixture.whenStable();
    http.match(() => true);
  });

  it('shows no lists for a new record', async () => {
    await open('/view/contacts/new');
    await answer(LIST, createLinkedView(''));
    expect(getElement().querySelector('table')).toBeNull();
    expect(getElement().querySelectorAll('ion-input')).toHaveLength(1);
  });
});

describe('a view of one record', () => {
  async function openRecord(id: string): Promise<void> {
    await open(`/view/contacts/${id}`);
    await answer(`${LIST}/${id}`, createView([id], 'main'));
    await answerNeighbours(id);
  }

  it('opens the first record', async () => {
    await open('/view/contacts');
    await answer(`${LIST}/records?offset=0&limit=50`, createView(['c1', 'c2'], 'main', 2));
    expect(getUrl()).toBe('/view/contacts/c1');
    http.expectOne('/api/v1/auth/me').flush({ id: 'github_1', name: 'The Octocat' });
    await answer(`${LIST}/c1`, createView(['c1'], 'main'));
    await answerNeighbours('c1');
    expect(isDisabled('Previous')).toBe(true);
    expect(isDisabled('Next')).toBe(false);
  });

  it('goes to the next record until the last one', async () => {
    await openRecord('c2');
    expect([isDisabled('Previous'), isDisabled('Next')]).toEqual([false, false]);
    await click('Next');
    expect(getUrl()).toBe('/view/contacts/c3');
    await answer(`${LIST}/c3`, createView(['c3'], 'main'));
    await answerNeighbours('c3');
    expect([isDisabled('Previous'), isDisabled('Next')]).toEqual([false, true]);
  });

  it('says when there are no records', async () => {
    await open('/view/contacts');
    await answer(`${LIST}/records?offset=0&limit=50`, createView([], 'main', 0));
    expect(getElement().textContent).toContain('There are no records yet.');
  });
});

describe('the header', () => {
  const getHeader = (): [path: string[], title: string | undefined] => [
    [...getElement().querySelectorAll('.path > *')].map((part) => part.textContent.trim()),
    getElement().querySelector('h1')?.textContent,
  ];

  function setMenu(item: Partial<MenuItem>): void {
    const items = [{ name: 'All contacts', area: 'business', ...item } as MenuItem];
    TestBed.inject<Store<object>>(Store).dispatch(MenuActions.loaded({ items }));
  }

  it('shows the group and the name of a list', async () => {
    setMenu({ id: 'contacts', group: 'Customers' });
    await open('/view/contacts');
    await answer(`${LIST}/records?offset=0&limit=50`, createView(['c1'], 'list', 1));
    await answerFirst();
    expect(getHeader()).toEqual([['Customers'], 'Contacts']);
  });

  it('shows the name of a record, and leads back to its list', async () => {
    setMenu({ id: 'people', recordViewId: 'contacts', group: 'Customers' });
    await open('/view/contacts/c1');
    await answer(`${LIST}/c1`, createView(['c1'], 'main'));
    // They come from the list, which can have another order.
    await answerNeighbours('c1', '/api/v1/view/people');
    expect(getHeader()).toEqual([['Customers', 'All contacts'], 'Alex']);

    await click('All contacts');
    expect(getUrl()).toBe('/view/people');
    http.match(() => true);
  });

  it('starts with the name of another data model, and stays in it', async () => {
    const model = { id: 'siebel', name: 'Siebel' };
    setMenu({ id: 'people', recordViewId: 'contacts', group: 'Parties', model });
    const url = '/api/v1/model/siebel/view/contacts';
    await open('/model/siebel/view/contacts/new');
    await answer(url, createView([''], 'main'));
    expect(getHeader()).toEqual([['Siebel', 'Parties', 'All contacts'], 'New record']);
    await click('All contacts');
    expect(getUrl()).toBe('/model/siebel/view/people');
    http.match(() => true);
  });

  it('shows the name of the view for a page that is not in the menu', async () => {
    // The same id in another area is another view.
    setMenu({ id: 'contacts', area: 'system' });
    await open('/view/contacts/c1');
    await answer(`${LIST}/c1`, createView(['c1'], 'main'));
    await answerNeighbours('c1');
    expect(getHeader()).toEqual([['Contacts'], 'Alex']);
  });

  it('shows the bottom bar only for messages', async () => {
    await open('/view/contacts/c1');
    expect(getElement().querySelector('ion-footer')?.textContent.trim()).toBe('Loading...');
    await answer(`${LIST}/c1`, createView(['c1'], 'main'));
    await answerNeighbours('c1');
    expect(getElement().querySelector('ion-footer')).toBeNull();
  });
});

describe('search, filters and order', () => {
  const RECORDS = `${LIST}/records?offset=0&limit=50`;

  async function enter(label: string, value: string): Promise<void> {
    const field = getElement().querySelector<HTMLInputElement>(`[aria-label="${label}"]`);
    if (field === null) throw new Error(`There is no field ${label}`);
    field.value = value;
    field.dispatchEvent(new Event(field.tagName === 'SELECT' ? 'change' : 'input'));
    await harness.fixture.whenStable();
  }
  /** Until the page sends its request. */
  const pause = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 350));

  async function openList(): Promise<void> {
    await open('/view/contacts');
    await answer(RECORDS, createView(['c1', 'c2'], 'list'));
    await answerFirst();
  }

  it('sends one request after the user has stopped typing, and keeps the open record', async () => {
    await openList();
    await enter('Search', 'j');
    await enter('Search', 'jam');
    http.expectNone(({ url }) => url.endsWith('/records'));
    await pause();
    const request = http.expectOne(({ url }) => url === `${LIST}/records`);
    expect(request.request.params.get('query')).toBe('(name=contains="jam")');
    request.flush(createView([], 'list', 0));
    await harness.fixture.whenStable();
    expect(getElement().textContent).toContain('No records match.');
    expect(getUrl()).toContain('record=c1');
    await click('Clear');
    await pause();
    await answer(RECORDS, createView(['c1', 'c2'], 'list'));
    expect(getRows()).toHaveLength(2);
  });

  it('sorts by a column, in the other direction, and then not at all', async () => {
    await openList();
    const getOrder = (): string | null | undefined =>
      getElement().querySelector('thead th')?.getAttribute('aria-sort');
    for (const [order, parameter] of [
      ['ascending', '&sort=name'],
      ['descending', '&sort=-name'],
      [null, ''],
    ] as const) {
      await click('Name');
      expect(getOrder()).toBe(order);
      await pause();
      await answer(`${RECORDS}${parameter}`, createView(['c1', 'c2'], 'list'));
    }
    // This column has no order of its own.
    await expect(click('Account')).rejects.toThrow('There is no button Account');
  });

  it('filters a column, and shows how many filters are used', async () => {
    await openList();
    await click('Filters');
    await enter('Filter by Main', 'true');
    await pause();
    const request = http.expectOne(({ url }) => url === `${LIST}/records`);
    expect(request.request.params.get('query')).toBe('main==true');
    request.flush(createView(['c1'], 'list'));
    await harness.fixture.whenStable();
    expect(getLabel(getElement().querySelector('[aria-expanded]')!)).toBe('Filters (1)');
  });

  it('keeps the search of a list that the user leaves', async () => {
    await openList();
    await enter('Search', 'alex');
    await pause();
    http.expectOne(({ url }) => url === `${LIST}/records`).flush(createView(['c1'], 'list'));
    await harness.fixture.whenStable();
    const store = TestBed.inject(Store);
    store.dispatch(
      ListActions.opened({ request: { area: 'business', viewId: 'x', offset: 0, limit: 50 } }),
    );
    http.expectOne('/api/v1/view/x/records?offset=0&limit=50').flush(createView([], 'list'));
    TestBed.inject(UiViewFacade).openList({ area: 'business', viewId: 'contacts' });
    const request = http.expectOne(({ url }) => url === `${LIST}/records`);
    expect(request.request.params.get('query')).toBe('(name=contains="alex")');
  });
});

describe('a list and its records in another view', () => {
  const PEOPLE = '/api/v1/view/people';
  const createList = (): View => {
    const view = createView(['c1', 'c2'], 'list', 60);
    const { grid } = view.viewItems;
    return {
      ...view,
      id: 'people',
      viewItems: { grid: { ...grid, openView: 'contacts' } },
    } as View;
  };

  it('uses the order of the list for the next record, and returns to the same page', async () => {
    const items = [{ id: 'people', recordViewId: 'contacts', name: 'People', area: 'business' }];
    TestBed.inject<Store<object>>(Store).dispatch(
      MenuActions.loaded({ items: items as MenuItem[] }),
    );
    await open('/view/people');
    await answer(`${PEOPLE}/records?offset=0&limit=50`, createList());
    await click('Name');
    await new Promise((resolve) => setTimeout(resolve, 350));
    await answer(`${PEOPLE}/records?offset=0&limit=50&sort=name`, createList());
    await click('Next page');
    await answer(`${PEOPLE}/records?offset=50&limit=50&sort=name`, createList());

    await click('Jamie');
    expect(getUrl()).toBe('/view/contacts/c2');
    await answer(`${LIST}/c2`, createView(['c2'], 'main'));
    await answerNeighbours('c2', PEOPLE, '?sort=name');
    await click('Next');
    // The page keeps its form until the next record is there.
    expect(getUrl()).toBe('/view/contacts/c3');
    await answer(`${LIST}/c3`, createView(['c3'], 'main'));
    await answerNeighbours('c3', PEOPLE, '?sort=name');

    await click('People');
    expect(getUrl()).toBe('/view/people');
    // Someone may have changed the records meanwhile.
    await answer(`${PEOPLE}/records?offset=50&limit=50&sort=name`, createList());
    http.match('/api/v1/auth/me');
  });
});

describe('deleting', () => {
  const RECORDS = `${LIST}/records?offset=0&limit=50`;
  const withDelete = (view: View): View => ({ ...view, canDelete: true });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('asks first, and then selects another record of the same list', async () => {
    const confirm = jest.spyOn(window, 'confirm').mockReturnValue(false);
    await open('/view/contacts');
    await answer(RECORDS, createView(['c1', 'c2'], 'list'));
    await answer(`${LIST}/c1`, withDelete(createView(['c1'], 'list')));
    await click('Delete');
    expect(confirm).toHaveBeenCalledWith('Delete Alex? You cannot undo this.');
    http.expectNone(`${LIST}/c1`);

    confirm.mockReturnValue(true);
    await click('Delete');
    const request = http.expectOne(`${LIST}/c1`);
    expect(request.request.method).toBe('DELETE');
    request.flush(null, { status: 204, statusText: 'No Content' });
    await harness.fixture.whenStable();
    expect(getUrl()).toBe('/view/contacts');
    await answer(RECORDS, createView(['c2'], 'list'));
    expect(getUrl()).toBe('/view/contacts?record=c2');
    await answer(`${LIST}/c2`, createView(['c2'], 'list'));
    expect(getSelected()).toEqual(['Jamie']);
    // The server did not allow it for this one.
    await expect(click('Delete')).rejects.toThrow('There is no button Delete');
  });

  it('shows why the server refused it', async () => {
    jest.spyOn(window, 'confirm').mockReturnValue(true);
    await open('/view/contacts');
    await answer(RECORDS, createView(['c1'], 'list'));
    await answer(`${LIST}/c1`, withDelete(createView(['c1'], 'list')));
    await click('Delete');
    http
      .expectOne(`${LIST}/c1`)
      .flush({ message: 'Alex is in use' }, { status: 409, statusText: 'Conflict' });
    await harness.fixture.whenStable();
    expect(getElement().querySelector('[role=alert]')?.textContent).toContain('Alex is in use');
    expect(getUrl()).toBe('/view/contacts?record=c1');
  });

  it('shows the next record if no list is known', async () => {
    jest.spyOn(window, 'confirm').mockReturnValue(true);
    await open('/view/contacts/c1');
    await answer(`${LIST}/c1`, withDelete(createView(['c1'], 'main')));
    await answerNeighbours('c1');
    await click('Delete');
    http.expectOne(`${LIST}/c1`).flush(null, { status: 204, statusText: 'No Content' });
    await harness.fixture.whenStable();
    // The address without a record has a page of its own.
    await new Promise((resolve) => setTimeout(resolve));
    await answer(`${LIST}/records?offset=0&limit=50`, createView(['c2'], 'main'));
    expect(getUrl()).toBe('/view/contacts/c2');
    await answer(`${LIST}/c2`, createView(['c2'], 'main'));
    await answerNeighbours('c2');
    // Each address without and with a record has a page of its own, which asks for the user.
    http.match('/api/v1/auth/me');
  });
});
