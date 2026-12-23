import { readFileSync } from 'node:fs';

import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';
import { load } from 'js-yaml';
import type { Router } from 'express';

import type { IUiViewEntity } from '@api/model/entity/ui-view-entity.entity.ts';
import type { IUiView } from '@api/model/entity/ui-view.entity.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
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
  it('returns all tables', async () => {
    const { status, body } = await asUser('GET', '/api/v1/metadata');
    expect(status).toBe(200);
    expect(Object.keys(body as object)).toEqual(
      expect.arrayContaining(['objects', 'views', 'templateSlots', 'viewItems', 'controls']),
    );
  });
});

describe('GET records', () => {
  it('returns a page and the total', async () => {
    const all = await asUser('GET', `${VIEW}/records`);
    expect(getIds(all, 'account')).toEqual(['acc_67890', 'acc_67891']);
    expect(getEntity(all, 'account')).toMatchObject({ total: 2 });
    const page = await asUser('GET', `${VIEW}/records?offset=1&limit=1`);
    expect(getIds(page, 'account')).toEqual(['acc_67891']);
    expect(getEntity(page, 'account')).toMatchObject({ total: 2 });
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
    ['too many records', 'limit=201', 'limit must be 200 or less'],
    ['no records', 'limit=0', 'limit must be 1 or more'],
    ['a fraction', 'offset=0.5', 'offset must be 0 or more'],
    ['text as number', 'limit=many', ''],
  ])('refuses %s', async (_case, parameters, message) => {
    const { status, body } = await asUser('GET', `${VIEW}/records?${parameters}`);
    expect(status).toBe(400);
    expect(body).toMatchObject({ code: 400, message: expect.stringContaining(message) });
  });
});

describe('POST a record', () => {
  const NEW = { name: 'New account', email: 'new@example.com' };

  it('sets the id, the date and the default values', async () => {
    const created = await asUser('POST', VIEW, toBody(NEW));
    expect(created.status).toBe(201);
    expect(getValues(created, 'account')).toEqual({ ...NEW, creditLimit: '' });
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
    expect(await server.dataSource.count('account')).toEqual({ isOk: true, data: 2 });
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

  it.each(['records', '../x', ''])('refuses the id %j', async (id) => {
    const body = toBody({ name: 'A' }, id);
    const response = await asAdministrator('POST', `${SYSTEM}/system-role-view`, body);
    expect(response).toMatchObject({ status: 400, body: { errors: [{ field: 'id' }] } });
  });

  it.each([
    ['role', 'boss', 'there is no role boss'],
    ['organizationId', 'x', 'there is no organization x'],
    ['positionId', '', 'there is no position '],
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
      Object.assign(
        rows.find(({ id }) => id === 'roleDescriptionTextBox')!,
        {
          attributeName: 'rule',
        },
      );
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
