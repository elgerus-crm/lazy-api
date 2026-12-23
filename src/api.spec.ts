import { readFileSync } from 'node:fs';

import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';
import { load } from 'js-yaml';
import type { Router } from 'express';

import type { IUiViewEntity } from '@api/model/entity/ui-view-entity.entity.ts';
import type { IUiView } from '@api/model/entity/ui-view.entity.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import { EntitySchemas } from '@api/service/data/entity-schemas.ts';
import { ViewChoicesService } from '@api/service/view-choices.service.ts';
import type { IViewDefinition } from '@api/service/view-builder.ts';
import { createTestAuth } from './auth/testing/test-auth.ts';
import { createApp } from './app.ts';
import { ADMINISTRATOR_ID, startTestServer, USER_ID } from './testing/test-server.ts';
import type { ITestResponse, ITestServer } from './testing/test-server.ts';

type Attributes = Record<string, string>;

const VIEW = '/api/v1/view/account-view';
const SYSTEM = '/api/v1/system/view';
const SYSTEM_TABLES = ['user', 'role', 'organization', 'position', 'responsibility', 'view'];

let server: ITestServer;

const asUser = (method: string, urlPath: string, body?: unknown): Promise<ITestResponse> =>
  server.request(USER_ID, method, urlPath, body);
const asAdministrator = (method: string, urlPath: string, body?: unknown): Promise<ITestResponse> =>
  server.request(ADMINISTRATOR_ID, method, urlPath, body);

function toBody(values: Attributes, id?: string): object {
  const uiAttributes = Object.entries(values).map(([name, value]) => ({ id: name, value }));
  return { id, uiEntityItems: [{ uiAttributes }] };
}

function getEntity({ body }: ITestResponse, name: string): EntityData<IUiViewEntity> {
  const entity = (body as EntityData<IUiView>).entityObject[name];
  if (entity === undefined) throw new Error(`No ${name} in ${JSON.stringify(body)}`);
  return entity;
}

function getIds(response: ITestResponse, name: string): string[] {
  return getEntity(response, name).uiEntityItems.map(({ id }) => id);
}

function getValues(response: ITestResponse, name: string): Attributes {
  const attributes = getEntity(response, name).uiEntityItems[0]?.uiAttributes ?? [];
  return Object.fromEntries(attributes.map(({ id, value }) => [id, value]));
}

beforeEach(async () => {
  server = await startTestServer();
});

afterEach(async () => {
  await server.stop();
});

describe('paths', () => {
  interface ILayer {
    route?: { path: string; methods: Record<string, boolean> };
    handle?: { stack?: ILayer[] };
  }

  function getRoutes(layers: ILayer[]): string[] {
    return layers.flatMap(({ route, handle }) =>
      route === undefined
        ? getRoutes(handle?.stack ?? [])
        : Object.keys(route.methods).map((method) => `${method} ${route.path}`),
    );
  }

  it('are the same in openapi.yaml and in the server', () => {
    const { paths } = load(readFileSync('openapi.yaml', 'utf8')) as {
      paths: Record<string, object>;
    };
    const described = Object.entries(paths).flatMap(([urlPath, methods]) =>
      Object.keys(methods).map((method) => `${method} ${urlPath.replace(/{(\w+)}/g, ':$1')}`),
    );
    const router = createApp(createTestAuth(server.dataSource)).router as Router;
    expect(getRoutes(router.stack as unknown as ILayer[]).sort()).toEqual(described.sort());
  });
});

describe('GET /api/v1/metadata', () => {
  it('returns all tables, but only to administrators', async () => {
    expect((await asUser('GET', '/api/v1/metadata')).status).toBe(403);
    const { status, body } = await asAdministrator('GET', '/api/v1/metadata');
    expect(status).toBe(200);
    expect(Object.keys(body as object)).toEqual(
      expect.arrayContaining(['objects', 'views', 'templateSlots', 'viewItems', 'controls']),
    );
  });
});

describe('GET records', () => {
  it('returns a page and the total', async () => {
    const all = await asUser('GET', `${VIEW}/records`);
    expect(getIds(all, 'account')).toEqual(['acc_67890', 'acc_67891', 'acc_67892', 'acc_67893']);
    expect(getEntity(all, 'account')).toMatchObject({ total: 4 });
    const page = await asUser('GET', `${VIEW}/records?offset=1&limit=1`);
    expect(getIds(page, 'account')).toEqual(['acc_67891']);
    expect(getEntity(page, 'account')).toMatchObject({ total: 4 });
  });

  it('filters, also without a match', async () => {
    const query = encodeURIComponent('creditLimit>100;name=="Acme Corporation"');
    const found = await asUser('GET', `${VIEW}/records?query=${query}`);
    expect(getIds(found, 'account')).toEqual(['acc_67890']);
    expect(getEntity(found, 'account')).toMatchObject({ total: 1 });
    const none = await asUser('GET', `${VIEW}/records?query=id==x`);
    expect(getEntity(none, 'account')).toMatchObject({ total: 0, uiEntityItems: [] });
  });

  it.each([
    ['a field that the view does not show', 'query=status==active', 'Unknown filter field status'],
    ['a wrong filter', 'query=name', 'Invalid filter'],
    ['too many records', 'limit=201', 'limit must be from 1 to 200'],
    ['no records', 'limit=0', 'limit must be from 1 to 200'],
    ['a fraction', 'offset=0.5', 'offset must be 0 or more'],
    ['text as number', 'limit=many', ''],
    ['an order by a hidden field', 'sort=status', 'Cannot sort by status'],
    ['an order by a reference', 'sort=-ownerId', 'Cannot sort by ownerId'],
    ['an order by an unknown field', 'sort=x', 'Cannot sort by x'],
  ])('refuses %s', async (_case, parameters, message) => {
    const { status, body } = await asUser('GET', `${VIEW}/records?${parameters}`);
    expect(status).toBe(400);
    expect(body).toMatchObject({ code: 400, message: expect.stringContaining(message) });
  });
});

describe('search and order', () => {
  const list = async (parameters: string): Promise<string[]> =>
    getIds(await asUser('GET', `/api/v1/view/contact-list-view/records?${parameters}`), 'contact');
  const search = (query: string): Promise<string[]> => list(`query=${encodeURIComponent(query)}`);

  it('finds a part of a text, in upper or lower case', async () => {
    expect(await search('name=contains=MORG')).toEqual(['con_67890']);
    expect(await search('name=contains="%"')).toEqual([]);
  });

  it('finds a reference by the name of its record', async () => {
    const acme = await search('accountId=contains=acme');
    expect(acme.length).toBeGreaterThan(0);
    expect(acme).toEqual(expect.arrayContaining(await search('accountId==acc_67890')));
    expect(await search('accountId=contains=acc_67890')).toEqual([]);
    expect(await search('accountId=contains=x9,name=contains=morgan')).toEqual(['con_67890']);
  });

  it('orders in both directions, and the pages together have every record once', async () => {
    const all = await list('sort=name');
    expect(await list('sort=-name')).toEqual(all.toReversed());
    const pages = await Promise.all(
      all.map((_id, offset) => list(`sort=isPrimary&limit=1&offset=${offset}`)),
    );
    expect(pages.flat().toSorted()).toEqual(all.toSorted());
  });

  it('says how each column can be compared', async () => {
    const { body } = await asUser('GET', '/api/v1/view/contact-list-view');
    const controls = Object.values(
      (body as EntityData<IUiView>).viewItems['contact-list-grid']?.controls ?? {},
    ).map(({ attributeName, valueType, isSortable }) => [attributeName, valueType, isSortable]);
    expect(controls).toEqual(
      expect.arrayContaining([
        ['name', 'string', true],
        ['accountId', 'string', false],
        ['isPrimary', 'boolean', true],
      ]),
    );
  });
});

describe('POST a record', () => {
  const NEW = { name: 'New account', email: 'new@example.com' };

  it('sets the id, the date and the default values', async () => {
    const created = await asUser('POST', VIEW, toBody(NEW));
    expect(created.status).toBe(201);
    expect(getValues(created, 'account')).toEqual({
      ...NEW,
      creditLimit: '',
      accountType: 'prospect',
      industry: '',
      parentAccountId: '',
      ownerId: '',
    });
    const { id } = getEntity(created, 'account');
    expect(id).toMatch(/^account_[0-9a-f-]{36}$/);
    const stored = await server.dataSource.get('account', id);
    expect(stored).toMatchObject({ isOk: true, data: { status: 'pending', isActive: false } });
    expect(stored.isOk && Date.parse(String(stored.data.createdAt))).toBeGreaterThan(
      Date.now() - 60_000,
    );
  });

  it.each([
    ['a missing field', toBody({ name: 'A' }), 'email', 'is required'],
    ['a wrong value', toBody({ ...NEW, email: 'x' }), 'email', 'Invalid email address'],
    [
      'a broken rule',
      toBody({ ...NEW, creditLimit: '5' }),
      'creditLimit',
      'only an active account can have credit',
    ],
    ['an id', toBody(NEW, 'acc_1'), 'id', 'is set by the server'],
  ])('refuses %s and names the field', async (_case, body, field, message) => {
    expect(await asUser('POST', VIEW, body)).toEqual({
      status: 400,
      body: { code: 400, message: `${field}: ${message}`, errors: [{ field, message }] },
    });
    expect(await server.dataSource.count('account')).toEqual({ isOk: true, data: 4 });
  });

  it('refuses a request without a body', async () => {
    expect((await asUser('POST', VIEW)).status).toBe(400);
  });
});

describe('POST a UI event', () => {
  const EVENT = {
    viewItemId: 'view-item-003',
    controlId: 'accountCreditLimitTextBox',
    event: 'blur',
    attributes: [{ id: 'creditLimit', value: '500' }],
  };

  it('checks unsaved changes and saves nothing', async () => {
    const pending = await asUser('POST', `${VIEW}/acc_67891/events`, EVENT);
    expect(pending).toEqual({
      status: 200,
      body: {
        errors: [{ field: 'creditLimit', message: 'only an active account can have credit' }],
      },
    });
    const stored = await server.dataSource.get('account', 'acc_67891');
    expect(stored.isOk && stored.data).not.toHaveProperty('creditLimit');
    const active = await asUser('POST', `${VIEW}/acc_67890/events`, EVENT);
    expect(active).toEqual({ status: 200, body: { errors: [] } });
  });

  it('reports a wrong value as a result', async () => {
    const attributes = [{ id: 'creditLimit', value: 'much' }];
    expect(
      await asUser('POST', `${VIEW}/acc_67890/events`, { ...EVENT, attributes }),
    ).toMatchObject({
      status: 200,
      body: { errors: [{ field: 'creditLimit', message: 'must be a number' }] },
    });
  });

  it.each([
    ['an unknown record', 'nobody', {}, 404],
    ['an unknown control', 'acc_67890', { controlId: 'x' }, 404],
    ['an unknown event', 'acc_67890', { event: 'shout' }, 400],
    ['another attribute', 'acc_67890', { attributes: [{ id: 'status', value: 'x' }] }, 400],
  ])('refuses %s', async (_case, id, change, status) => {
    const response = await asUser('POST', `${VIEW}/${id}/events`, { ...EVENT, ...change });
    expect(response.status).toBe(status);
  });
});

describe('access to system tables', () => {
  const REQUESTS = [
    ['GET', ''],
    ['POST', ''],
    ['GET', '/records'],
    ['GET', `/${USER_ID}`],
    ['PUT', `/${USER_ID}`],
    ['POST', `/${USER_ID}/events`],
  ] as const;

  it.each(REQUESTS)('%s %s is only for administrators', async (method, suffix) => {
    const urlPath = `${SYSTEM}/system-user-view${suffix}`;
    const body = method === 'GET' ? undefined : {};
    expect((await server.request(undefined, method, urlPath, body)).status).toBe(401);
    expect(await asUser(method, urlPath, body)).toMatchObject({ status: 403, body: { code: 403 } });
    expect((await asAdministrator(method, urlPath, body)).status).toBe(
      method === 'GET' ? 200 : 400,
    );
  });

  it.each(REQUESTS)('%s %s is refused in the normal views', async (method, suffix) => {
    const body = method === 'GET' ? undefined : {};
    for (const table of SYSTEM_TABLES) {
      const urlPath = `/api/v1/view/system-${table}-view${suffix}`;
      expect((await asAdministrator(method, urlPath, body)).status).toBe(404);
    }
  });

  it('is refused when a normal view shows a system table as linked item', async () => {
    await server.editTable('business_model_object', (rows) => {
      const link = {
        id: 'l',
        name: 'l',
        source: 'account',
        sourceField: 'name',
        target: 'user',
        targetField: 'name',
      };
      Object.assign(rows[0]!, { items: [{ id: 'users', name: 'Users', item: 'user', link }] });
    });
    expect((await asUser('GET', `${VIEW}/acc_67890`)).status).toBe(200);
    await server.editTable('view_item', (rows) => {
      Object.assign(
        rows.find(({ id }) => id === 'view-item-003')!,
        { objectItem: 'users' },
      );
    });
    expect((await asUser('GET', `${VIEW}/acc_67890`)).status).toBe(404);
  });

  it('does not open normal views in the system area', async () => {
    expect((await asAdministrator('GET', `${SYSTEM}/account-view/acc_67890`)).status).toBe(404);
  });
});

describe('GET /api/v1/menu', () => {
  const MENU = '/api/v1/menu';
  const getNames = ({ body }: ITestResponse): string[] =>
    (body as { area: string; name: string }[]).map(({ area, name }) => `${area}: ${name}`);

  it('lists system views only for administrators', async () => {
    const business = getNames(await asUser('GET', MENU));
    expect(business.slice(0, 2)).toEqual(['business: Accounts', 'business: Contacts']);
    expect(business.every((name) => name.startsWith('business: '))).toBe(true);
    expect(getNames(await asAdministrator('GET', MENU))).toEqual([
      ...business,
      'system: Users',
      'system: Roles',
      'system: Organizations',
      'system: Positions',
      'system: Responsibilities',
      'system: View access',
      'system: Views',
    ]);
    expect((await server.request(undefined, 'GET', MENU)).status).toBe(401);
  });

  it('tells the group of a view', async () => {
    const { body } = await asAdministrator('GET', MENU);
    const groups = (body as { id: string; group?: string }[]).map(({ id, group }) => [id, group]);
    expect(Object.fromEntries(groups)).toMatchObject({
      'account-list-view': 'Customers',
      'quote-list-view': 'Sales',
      'system-user-view': undefined,
    });
  });

  it('tells which view opens the records of a list', async () => {
    const { body } = await asAdministrator('GET', MENU);
    const views = (body as { id: string; model?: object; recordViewId?: string }[]).map(
      ({ id, model, recordViewId }) => [`${model ? 'model ' : ''}${id}`, recordViewId],
    );
    expect(Object.fromEntries(views)).toMatchObject({
      'account-list-view': 'account-view',
      'model party-list-view': 'party-main-view',
      'system-role-view': undefined,
    });
  });

  it('shows a new view, unless it is hidden', async () => {
    const setHidden = (isHidden: boolean): Promise<void> =>
      server.editTable('view', (rows) => {
        const view = rows.find(({ id }) => id === 'contact-main-view')!;
        if (isHidden) view.isInMenu = false;
        else delete view.isInMenu;
      });
    await setHidden(false);
    expect(getNames(await asUser('GET', MENU))).toContain('business: Contact');
    await setHidden(true);
    expect(getNames(await asUser('GET', MENU))).not.toContain('business: Contact');
  });

  it('allows new records in a list whose rows open a view with a form', async () => {
    const { body } = await asUser('GET', '/api/v1/view/account-list-view/records');
    const view = body as EntityData<IUiView>;
    expect(view.canCreate).toBe(true);
    expect(view.viewItems['account-list']?.openView).toBe('account-view');
  });
});

describe('contacts', () => {
  const LIST = '/api/v1/view/contact-list-view';
  const CONTACT = { name: 'Kim', email: 'kim@example.com', accountId: 'acc_67891' };

  function getChoices(response: ITestResponse, name: string, entity = 'contact'): unknown[] {
    return getEntity(response, entity).uiEntityItems.map(({ uiAttributes }) =>
      uiAttributes.find(({ id }) => id === name)?.choices?.map(({ id, label }) => [id, label]),
    );
  }

  it('describes the layout of a list view', async () => {
    const { body } = await asUser('GET', `${LIST}/records`);
    const view = body as EntityData<IUiView>;
    expect(view.viewType).toBe('list');
    expect(
      view.slots.map(({ slotNumber, row, columnSpan }) => [slotNumber, row, columnSpan]),
    ).toEqual([
      [1, 1, 12],
      [2, 2, 12],
    ]);
    expect(
      Object.values(view.viewItems).map(({ id, itemType, slotNumber }) => [
        id,
        itemType,
        slotNumber,
      ]),
    ).toEqual([
      ['contact-list-grid', 'list', 1],
      ['contact-list-form', 'form', 2],
    ]);
  });

  it('describes a new screen that exists only as table rows', async () => {
    const view = { id: 'address-view', name: 'Addresses' };
    const template = { id: 'address-template', name: 'Addresses' };
    const object = { id: 'address-object', name: 'Address' };
    const row = (id: string): object => ({ id, name: id });
    await server.editTable('business_model_object', (rows) =>
      rows.push({ ...object, main: 'address', items: [] }),
    );
    await server.editTable('view', (rows) =>
      rows.push({ ...view, object, viewType: 'list', viewUiTemplate: template }),
    );
    await server.editTable('view_template_slot', (rows) =>
      rows.push({ ...row('slot'), template, slotNumber: 1, row: 1, column: 1, columnSpan: 6 }),
    );
    await server.editTable('view_item', (rows) =>
      rows.push({ ...row('grid'), view, uiElement: row('g'), itemType: 'list', slotNumber: 1 }),
    );
    await server.editTable('view_item_control', (rows) =>
      rows.push({
        ...row('city'),
        viewItem: row('grid'),
        attributeName: 'city',
        controlType: 'text',
        label: 'City',
      }),
    );
    const response = await asUser('GET', '/api/v1/view/address-view/records');
    expect(response).toMatchObject({
      status: 200,
      body: {
        viewType: 'list',
        slots: [{ slotNumber: 1, columnSpan: 6 }],
        viewItems: { grid: { itemType: 'list', controls: { city: { label: 'City' } } } },
      },
    });
    expect(getValues(response, 'address')).toEqual({ city: 'Bilbao' });
  });

  it('offers every account in a form, and only the chosen one in a list', async () => {
    const accounts = [
      ['acc_67890', 'Acme Corporation'],
      ['acc_67893', 'Acme Logistics'],
      ['acc_67891', expect.any(String)],
      ['acc_67892', 'Nordic Components'],
    ];
    expect(getChoices(await asUser('GET', `${LIST}/con_67890`), 'accountId')).toEqual([accounts]);
    expect(getChoices(await asUser('GET', LIST), 'accountId')).toEqual([accounts]);
    expect(getChoices(await asUser('GET', `${LIST}/records`), 'accountId')).toEqual([
      [accounts[0]],
      [accounts[0]],
      [accounts[2]],
      [accounts[3]],
      [accounts[1]],
    ]);
  });

  it('offers the fixed values of a field and its default', async () => {
    await server.editTable('view_item_control', (rows) =>
      rows.push({
        id: 'statusSelect',
        name: 'statusSelect',
        viewItem: { id: 'view-item-003', name: 'AccountDetails' },
        attributeName: 'status',
        controlType: 'select',
      }),
    );
    const empty = await asUser('GET', VIEW);
    expect(getValues(empty, 'account')).toMatchObject({ status: 'pending' });
    const values = ['active', 'pending'].map((value) => [value, value]);
    expect(getChoices(empty, 'status', 'account')).toEqual([expect.arrayContaining(values)]);
  });

  it('never offers rows of a system table in a business view', async () => {
    const spec = load(readFileSync('openapi.yaml', 'utf8')) as {
      components: { schemas: Record<string, { properties: Record<string, object> }> };
    };
    Object.assign(spec.components.schemas.Account!.properties.ownerId!, { 'x-references': 'user' });
    const service = new ViewChoicesService(server.dataSource, new EntitySchemas(spec));
    const definition = {
      object: { main: 'account' },
      items: [{ id: 'form' }],
      controls: [{ viewItem: { id: 'form' }, attributeName: 'ownerId', controlType: 'select' }],
    } as unknown as IViewDefinition;
    expect(await service.load(definition, [], true, 'all')).toEqual({
      isOk: true,
      data: new Map(),
    });
  });

  it('creates a contact for an account', async () => {
    const created = await asUser('POST', LIST, toBody({ ...CONTACT, isPrimary: 'true' }));
    expect(created.status).toBe(201);
    expect(getValues(created, 'contact')).toMatchObject({ ...CONTACT, isPrimary: 'true' });
  });

  it.each([
    ['an unknown account', { accountId: 'x' }, 'accountId', 'there is no account x'],
    ['no account', { accountId: '' }, 'accountId', 'is required'],
    ['a blank name', { name: ' ' }, 'name', 'is required'],
  ])('refuses %s', async (_case, change, field, message) => {
    const expected = { status: 400, body: { errors: [{ field, message }] } };
    expect(await asUser('POST', LIST, toBody({ ...CONTACT, ...change }))).toMatchObject(expected);
    const changed = toBody(change, 'con_67890');
    expect(await asUser('PUT', `${LIST}/con_67890`, changed)).toMatchObject(expected);
  });
});

describe('system administration', () => {
  const USERS = `${SYSTEM}/system-user-view`;

  it.each(SYSTEM_TABLES)('lists the %s table', async (table) => {
    const response = await asAdministrator('GET', `${SYSTEM}/system-${table}-view/records`);
    expect(getEntity(response, table).uiEntityItems.length).toBeGreaterThan(0);
  });

  it('shows the default values of a user, and changes the role at once', async () => {
    const user = await asAdministrator('GET', `${USERS}/${USER_ID}`);
    expect(getValues(user, 'user')).toEqual({
      name: 'The Octocat',
      role: 'user',
      organizationId: 'default-organization',
      positionId: 'default-position',
      responsibilityId: 'default-responsibility',
    });
    expect((await asUser('GET', `${USERS}/records`)).status).toBe(403);
    const body = toBody({ role: 'administrator' }, USER_ID);
    expect((await asAdministrator('PUT', `${USERS}/${USER_ID}`, body)).status).toBe(200);
    expect((await asUser('GET', `${USERS}/records`)).status).toBe(200);
  });

  it('tells other users whom to ask', async () => {
    expect(await asUser('GET', `${USERS}/records`)).toMatchObject({
      status: 403,
      body: { message: 'Only administrators may do this. Ask an administrator for help.' },
    });
  });

  it('allows new records only where a form has every required field', async () => {
    const allowed = await Promise.all(
      SYSTEM_TABLES.map(async (table) => {
        const { body } = await asAdministrator('GET', `${SYSTEM}/system-${table}-view/records`);
        return [table, (body as EntityData<IUiView>).canCreate];
      }),
    );
    // A user needs a GitHub account number, and a view needs a template.
    expect(Object.fromEntries(allowed)).toEqual({
      user: false,
      role: true,
      organization: true,
      position: true,
      responsibility: true,
      view: false,
    });
  });

  it('creates a role without an id and offers it by name for a user', async () => {
    const created = await asAdministrator(
      'POST',
      `${SYSTEM}/system-role-view`,
      toBody({ name: 'Sales' }),
    );
    expect(created.status).toBe(201);
    const [role = ''] = getIds(created, 'role');
    const findRole = (response: ITestResponse): unknown =>
      getEntity(response, 'user')
        .uiEntityItems.find(({ id }) => id === USER_ID)
        ?.uiAttributes.find(({ id }) => id === 'role')
        ?.choices?.map(({ label }) => label);
    expect(findRole(await asAdministrator('GET', `${USERS}/${USER_ID}`))).toEqual(
      expect.arrayContaining(['Administrator', 'Sales', 'User']),
    );

    const body = toBody({ role }, USER_ID);
    expect((await asAdministrator('PUT', `${USERS}/${USER_ID}`, body)).status).toBe(200);
    expect(findRole(await asAdministrator('GET', `${USERS}/records`))).toEqual(['Sales']);
  });

  it('creates an organization and moves a user to it', async () => {
    const organizations = `${SYSTEM}/system-organization-view`;
    const body = toBody({ name: 'Sales' }, 'sales');
    expect((await asAdministrator('POST', organizations, body)).status).toBe(201);
    expect(await asAdministrator('POST', organizations, body)).toMatchObject({
      status: 409,
      body: { code: 409 },
    });
    const moved = await asAdministrator(
      'PUT',
      `${USERS}/${USER_ID}`,
      toBody({ organizationId: 'sales' }, USER_ID),
    );
    expect(getValues(moved, 'user')).toMatchObject({ organizationId: 'sales' });
  });

  it.each(['records', 'new', '../x', ''])('refuses the id %j', async (id) => {
    const body = toBody({ name: 'A' }, id);
    const response = await asAdministrator('POST', `${SYSTEM}/system-role-view`, body);
    expect(response).toMatchObject({ status: 400, body: { errors: [{ field: 'id' }] } });
  });

  it.each([
    ['role', 'boss', 'there is no role boss'],
    ['organizationId', 'x', 'there is no organization x'],
    ['positionId', '', 'is required'],
    ['responsibilityId', 'x', 'there is no responsibility x'],
  ])('refuses an unknown %s', async (field, value, message) => {
    const body = toBody({ [field]: value }, USER_ID);
    expect(await asAdministrator('PUT', `${USERS}/${USER_ID}`, body)).toMatchObject({
      status: 400,
      body: { errors: [{ field, message }] },
    });
  });

  it('refuses to change the own role, but not other fields', async () => {
    const urlPath = `${USERS}/${ADMINISTRATOR_ID}`;
    const role = toBody({ role: 'user' }, ADMINISTRATOR_ID);
    expect(await asAdministrator('PUT', urlPath, role)).toMatchObject({
      status: 400,
      body: { errors: [{ field: 'role', message: 'you cannot change your own role' }] },
    });
    const name = toBody({ name: 'Boss', role: 'administrator' }, ADMINISTRATOR_ID);
    expect((await asAdministrator('PUT', urlPath, name)).status).toBe(200);
  });

  it('changes a view, but not so that the server could not start again', async () => {
    const urlPath = `${SYSTEM}/system-view-view/account-view`;
    const saved = await asAdministrator(
      'PUT',
      urlPath,
      toBody({ name: 'Customers' }, 'account-view'),
    );
    expect(getValues(saved, 'view')).toMatchObject({ name: 'Customers' });
    expect((await asUser('GET', VIEW)).body).toMatchObject({ name: 'Customers' });

    // A view that edits the event table, whose rule names must exist.
    await server.editTable('business_model_object', (rows) =>
      rows.push({ id: 'events', name: 'Events', main: 'entity_event', items: [] }),
    );
    // The view table was saved above, so the change goes through the data source.
    await server.dataSource.update('view', 'system-role-view', {
      object: { id: 'events', name: 'Events' },
    });
    await server.editTable('view_item_control', (rows) => {
      for (const id of ['role-list-description', 'roleDescriptionTextBox']) {
        Object.assign(
          rows.find((row) => row.id === id)!,
          { attributeName: 'rule' },
        );
      }
    });
    const id = 'account-status';
    expect(
      await asAdministrator('PUT', `${SYSTEM}/system-role-view/${id}`, toBody({ rule: 'x' }, id)),
    ).toMatchObject({
      status: 400,
      body: { errors: [{ message: `event ${id}: unknown rule x` }] },
    });
  });
});
