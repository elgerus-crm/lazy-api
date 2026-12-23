import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { container } from 'tsyringe';

import { DATA_FOLDERS } from '@api/service/data-folders.ts';
import type { IUiViewEntity } from '@api/model/entity/ui-view-entity.entity.ts';
import type { IUiView } from '@api/model/entity/ui-view.entity.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';

import { createApp, redirectRootToDocs } from './app.ts';
import { createTestAuth, USER_ROW } from './auth/testing/test-auth.ts';
import { GenericDataSourceService } from './services/data/generic-data-source.service.ts';
import { ensureSystemDefaults } from './services/system-defaults.ts';

type View = EntityData<IUiView>;
type ViewEntity = EntityData<IUiViewEntity>;

const ACCOUNT_PATH = '/api/v1/view/account-view/acc_67890';
const PENDING_PATH = '/api/v1/view/account-view/acc_67891';

let folder: string;
let server: Server;
let cookie: string;

type AddRoutes = Parameters<typeof createApp>[1];

async function start(addRoutes?: AddRoutes): Promise<void> {
  container.clearInstances();
  container.register(DATA_FOLDERS, {
    useValue: { examples: path.join(folder, 'examples'), data: path.join(folder, 'data') },
  });
  const dataSource = container.resolve(GenericDataSourceService);
  await ensureSystemDefaults(dataSource);
  await dataSource.upsert('user', USER_ROW);
  const auth = createTestAuth(dataSource);
  cookie = `session=${auth.createSession(USER_ROW.id)}`;
  await new Promise<void>((resolve) => {
    server = createApp(auth, addRoutes).listen(0, () => resolve());
  });
}

async function stop(): Promise<void> {
  await new Promise<void>((resolve) => server.close(() => resolve()));
}

async function request(
  urlPath: string,
  init?: RequestInit,
): Promise<{ status: number; body: unknown }> {
  const { port } = server.address() as AddressInfo;
  const response = await fetch(`http://localhost:${port}${urlPath}`, {
    ...init,
    headers: { ...init?.headers, cookie },
  });
  return { status: response.status, body: await response.json() };
}

async function requestRaw(urlPath: string): Promise<Response> {
  const { port } = server.address() as AddressInfo;
  return fetch(`http://localhost:${port}${urlPath}`, {
    headers: { cookie },
    redirect: 'manual',
  });
}

function put(body: unknown): RequestInit {
  return {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  };
}

async function readTable(file: string): Promise<Record<string, unknown>[]> {
  const text = await readFile(path.join(folder, file), 'utf8');
  return JSON.parse(text) as Record<string, unknown>[];
}

async function editTable(
  file: string,
  edit: (rows: Record<string, unknown>[]) => void,
): Promise<void> {
  const rows = await readTable(file);
  edit(rows);
  await writeFile(path.join(folder, file), JSON.stringify(rows));
}

function getValues(view: unknown): Record<string, string> {
  const attributes = (view as View).entityObject.account?.uiEntityItems[0]?.uiAttributes ?? [];
  return Object.fromEntries(attributes.map(({ id, value }) => [id, value]));
}

/** The entity as the API returns it, with some values changed. */
async function readEntity(
  changes: Record<string, string>,
  urlPath = ACCOUNT_PATH,
): Promise<ViewEntity> {
  const { body } = await request(urlPath);
  const entity = (body as View).entityObject.account;
  if (entity === undefined) throw new Error('The view has no account');
  for (const attribute of entity.uiEntityItems.flatMap((item) => item.uiAttributes)) {
    attribute.value = changes[attribute.id] ?? attribute.value;
  }
  return entity;
}

beforeEach(async () => {
  folder = await mkdtemp(path.join(tmpdir(), 'lazy-api-app-'));
  await cp(path.join(process.cwd(), 'examples'), path.join(folder, 'examples'), {
    recursive: true,
  });
  await start();
});

afterEach(async () => {
  await stop();
  await rm(folder, { recursive: true, force: true });
});

describe('GET /', () => {
  it('redirects to the Swagger UI', async () => {
    await stop();
    await start(redirectRootToDocs);

    const response = await requestRaw('/');

    expect(response.status).toBe(302);
    expect(response.headers.get('location')).toBe('/docs/swagger');
  });
});

describe('GET /api/v1/view', () => {
  it('returns the documented example', async () => {
    const examples = JSON.parse(await readFile('examples/ui-view.json', 'utf8')) as unknown[];
    expect(await request(ACCOUNT_PATH)).toEqual({ status: 200, body: examples[0] });
  });

  it('returns a view with an empty entity', async () => {
    const { status, body } = await request('/api/v1/view/account-view');
    expect(status).toBe(200);
    expect(body).toMatchObject({ id: 'account-view', entityObject: { account: { id: '' } } });
    expect(getValues(body)).toMatchObject({ name: '', creditLimit: '' });
  });

  it.each([
    ['view', '/api/v1/view/unknown'],
    ['view with an entity', '/api/v1/view/unknown/acc_67890'],
    ['entity', '/api/v1/view/account-view/unknown'],
    ['path', '/api/v1/unknown'],
  ])('returns 404 for an unknown %s', async (_case, urlPath) => {
    const { status, body } = await request(urlPath);
    expect(status).toBe(404);
    expect(body).toMatchObject({ code: 404 });
  });

  it('lists the rules of each field that run on a UI event', async () => {
    await editTable('examples/entity_event.json', (rows) => {
      const rule = { targetEntity: 'account', event: 'save', rule: 'creditNeedsActiveAccount' };
      rows.push({ ...rule, id: 'all', name: 'All', uiEvents: ['focus'], order: 30 });
      rows.push({ ...rule, id: 'saving', name: 'Only saving', uiEvents: [], order: 40 });
    });
    const view = (await request(ACCOUNT_PATH)).body as View;
    const attributes = view.entityObject.account?.uiEntityItems[0]?.uiAttributes ?? [];
    expect(
      attributes
        .slice(0, 3)
        .map(({ id, businessLogic }) => [
          id,
          businessLogic.map((logic) => [logic.id, logic.events, logic.uiEvents]),
        ]),
    ).toEqual([
      ['name', [['all', ['save'], ['focus']]]],
      ['email', [['all', ['save'], ['focus']]]],
      [
        'creditLimit',
        [
          ['account-credit-limit', ['validate'], ['blur']],
          ['all', ['save'], ['focus']],
        ],
      ],
    ]);
  });

  it('shows linked entities that cannot be edited', async () => {
    const view = (await request(ACCOUNT_PATH)).body as View;
    expect(getValues(view)).not.toHaveProperty('city');
    const addresses = view.entityObject['account-addresses']?.uiEntityItems ?? [];
    expect(
      addresses.map(({ id, isEditable, uiAttributes }) => [
        id,
        isEditable,
        uiAttributes.find((attribute) => attribute.id === 'city')?.value,
      ]),
    ).toEqual([
      ['adr_12345', false, 'Bilbao'],
      ['adr_12346', false, 'Paris'],
    ]);
    const linked = addresses.flatMap((item) => item.uiAttributes);
    expect(linked.flatMap((attribute) => attribute.businessLogic)).toEqual([]);

    const entity = await readEntity({});
    entity.uiEntityItems[0]!.uiAttributes = addresses[0]!.uiAttributes;
    expect(await request(ACCOUNT_PATH, put(entity))).toMatchObject({
      status: 400,
      body: { message: 'Attribute street cannot be changed in view account-view' },
    });
  });

  it('hides file paths when a table cannot be read', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    await writeFile(path.join(folder, 'examples', 'view.json'), '{');
    expect(await request(ACCOUNT_PATH)).toEqual({
      status: 500,
      body: { code: 500, message: 'Internal server error' },
    });
    expect(log).toHaveBeenCalledTimes(1);
    log.mockRestore();
  });
});

describe('PUT /api/v1/view', () => {
  it('keeps a saved change after a restart, without changing the examples', async () => {
    const entity = await readEntity({ name: 'New name', email: 'new@example.com' });
    const saved = await request(ACCOUNT_PATH, put(entity));
    expect(saved.status).toBe(200);
    expect(getValues(saved.body)).toMatchObject({ name: 'New name', email: 'new@example.com' });

    await stop();
    await start();
    expect(getValues((await request(ACCOUNT_PATH)).body)).toMatchObject({
      name: 'New name',
      email: 'new@example.com',
    });

    const [original, stored] = await Promise.all(
      ['examples/account.json', 'data/account.json'].map(
        async (file) =>
          JSON.parse(await readFile(path.join(folder, file), 'utf8')) as Record<string, unknown>[],
      ),
    );
    expect(original?.[0]).toMatchObject({ name: 'Acme Corporation' });
    // Fields without a control, and other accounts, stay as they were.
    expect(stored).toEqual([
      { ...original?.[0], name: 'New name', email: 'new@example.com' },
      ...(original ?? []).slice(1),
    ]);
  });

  it('keeps simultaneous changes of different fields', async () => {
    const entity = await readEntity({ name: 'New name', email: 'new@example.com' });
    const [item] = entity.uiEntityItems;
    if (item === undefined) throw new Error('The entity has no item');
    const responses = await Promise.all(
      item.uiAttributes.map((attribute) =>
        request(
          ACCOUNT_PATH,
          put({ ...entity, uiEntityItems: [{ ...item, uiAttributes: [attribute] }] }),
        ),
      ),
    );
    expect(responses.length).toBeGreaterThan(2);
    expect(responses.filter(({ status }) => status !== 200)).toEqual([]);
    expect(getValues((await request(ACCOUNT_PATH)).body)).toMatchObject({
      name: 'New name',
      email: 'new@example.com',
    });
  });

  it.each([
    ['an empty name', { name: '  ' }],
    ['a wrong email', { email: 'no-email' }],
    ['a credit limit that is no number', { creditLimit: 'much' }],
    ['a negative credit limit', { creditLimit: '-1' }],
  ])('returns 400 for %s and saves nothing', async (_case, changes) => {
    const [field] = Object.keys(changes);
    const entity = await readEntity(changes);
    const { status, body } = await request(ACCOUNT_PATH, put(entity));
    expect(status).toBe(400);
    expect(body).toMatchObject({
      code: 400,
      message: expect.stringMatching(new RegExp(`^${field}: `)),
    });
    expect(getValues((await request(ACCOUNT_PATH)).body)).toMatchObject({
      name: 'Acme Corporation',
      email: 'contact@example.com',
    });
  });

  it('converts numbers, and removes a value when the control is empty', async () => {
    const saved = await request(ACCOUNT_PATH, put(await readEntity({ creditLimit: '20.5' })));
    expect(getValues(saved.body)).toMatchObject({ creditLimit: '20.5' });
    expect((await readTable('data/account.json'))[0]).toMatchObject({ creditLimit: 20.5 });

    const cleared = await request(ACCOUNT_PATH, put(await readEntity({ creditLimit: '' })));
    expect(cleared.status).toBe(200);
    expect(getValues(cleared.body)).toMatchObject({ creditLimit: '' });
    expect((await readTable('data/account.json'))[0]).not.toHaveProperty('creditLimit');
  });

  it('rejects a broken rule and names the field', async () => {
    const entity = await readEntity({ creditLimit: '500' }, PENDING_PATH);
    expect(await request(PENDING_PATH, put(entity))).toEqual({
      status: 400,
      body: {
        code: 400,
        message: 'creditLimit: only an active account can have credit',
        errors: [{ field: 'creditLimit', message: 'only an active account can have credit' }],
      },
    });
    expect(getValues((await request(PENDING_PATH)).body)).toMatchObject({ creditLimit: '' });
  });

  it('checks only the rules of the attributes that it receives', async () => {
    await editTable('examples/account.json', (rows) => Object.assign(rows[1]!, { creditLimit: 5 }));
    const entity = await readEntity({ name: 'Renamed' }, PENDING_PATH);
    const [item] = entity.uiEntityItems;
    item!.uiAttributes = item!.uiAttributes.filter(({ id }) => id === 'name');
    expect((await request(PENDING_PATH, put(entity))).status).toBe(200);
  });

  it('returns 400 for an attribute without a control', async () => {
    const entity = await readEntity({});
    entity.uiEntityItems[0]?.uiAttributes.push({
      ...entity.uiEntityItems[0].uiAttributes[0]!,
      id: 'status',
    });
    expect(await request(ACCOUNT_PATH, put(entity))).toMatchObject({
      status: 400,
      body: { message: 'Attribute status cannot be changed in view account-view' },
    });
  });

  it.each([
    ['another id', { id: 'acc_67891', uiEntityItems: [] }],
    ['a wrong structure', { id: 'acc_67890' }],
    ['malformed JSON', '{'],
  ])('returns 400 for %s', async (_case, body) => {
    expect(await request(ACCOUNT_PATH, put(body))).toMatchObject({
      status: 400,
      body: { code: 400 },
    });
  });

  it('tells the hosting that it runs, without a user', async () => {
    const { port } = server.address() as AddressInfo;
    const response = await fetch(`http://localhost:${port}/health`);
    expect([response.status, await response.json()]).toEqual([200, { status: 'ok' }]);
  });

  it('returns 404 for an unknown entity', async () => {
    const entity = await readEntity({});
    const result = await request('/api/v1/view/account-view/unknown', put(entity));
    expect(result).toMatchObject({ status: 404, body: { code: 404 } });
  });
});
