import path from 'node:path';

import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from '@jest/globals';
import type { MongoMemoryServer } from 'mongodb-memory-server-core';

import { DataStorage } from '@api/service/data/data-storage.ts';
import { EntitySchemas } from '@api/service/data/entity-schemas.ts';
import { MONGO_START_TIMEOUT, startMongo } from '@api/service/data/testing/mongo-server.ts';
import { seed } from '@api/service/seed.ts';
import type { ISeedTarget } from '@api/service/seed.ts';
import { startTestServer, USER_ID } from './testing/test-server.ts';
import type { ITestServer } from './testing/test-server.ts';

const FOLDERS = { examples: path.resolve('examples'), data: path.resolve('examples') };
const SIEBEL = { ...FOLDERS, examples: path.resolve('models/siebel/examples') };
const SCHEMAS = EntitySchemas.fromFile('openapi.yaml');
const SIEBEL_SCHEMAS = EntitySchemas.fromFile('models/siebel/openapi.yaml', 'openapi.yaml');

// Each test writes some thousand rows.
jest.setTimeout(60_000);

let mongo: MongoMemoryServer;
let storage: DataStorage;
let targets: ISeedTarget[];
let databases = 0;

const confirm = jest.fn<(question: string) => Promise<boolean>>();
const fill = (replacesMetadata = false): ReturnType<typeof seed> =>
  seed(targets, { replacesMetadata, confirm });

beforeAll(async () => {
  mongo = await startMongo();
}, MONGO_START_TIMEOUT);

afterAll(async () => {
  await mongo.stop();
});

beforeEach(() => {
  databases += 1;
  storage = new DataStorage({
    DATA_SOURCE: 'mongodb',
    MONGODB_URL: mongo.getUri(),
    MONGODB_DATABASE: `test_${databases}`,
  });
  targets = [
    { name: 'application', ...FOLDERS, adapter: storage.createAdapter(FOLDERS), schemas: SCHEMAS },
    {
      name: 'siebel',
      ...SIEBEL,
      adapter: storage.createAdapter(SIEBEL, 'siebel'),
      schemas: SIEBEL_SCHEMAS,
    },
  ];
  confirm.mockReset().mockResolvedValue(true);
});

afterEach(async () => {
  await storage.close();
});

describe('seed', () => {
  it('fills the empty tables of each model, and only these', async () => {
    const seeded = await fill();
    expect(seeded.length).toBeGreaterThan(80);
    expect(await fill()).toEqual([]);

    const [application, siebel] = targets.map(({ adapter }) => adapter);
    const count = async (type: string): Promise<unknown[]> => [
      await application?.count(type, {}),
      await siebel?.count(type, {}),
    ];
    expect(await count('account')).toEqual([
      { isOk: true, data: 4 },
      { isOk: true, data: 0 },
    ]);
    const [, siebelAccounts] = await count('siebel_org_ext');
    expect(siebelAccounts).not.toEqual({ isOk: true, data: 0 });
    expect(confirm).not.toHaveBeenCalled();

    // Deleted rows do not come back either.
    const accounts = await application?.find('account', {});
    for (const { id } of accounts?.isOk ? accounts.data : []) {
      await application?.delete('account', id);
    }
    expect(await count('account')).toEqual([
      { isOk: true, data: 0 },
      { isOk: true, data: 0 },
    ]);
    expect(await fill()).toEqual([]);
  });

  it('replaces the metadata only after a question, and leaves the records', async () => {
    const { adapter } = targets[0]!;
    // Nothing gets lost in an empty database.
    await fill(true);
    expect(confirm).not.toHaveBeenCalled();
    expect(await adapter.count('account', {})).toEqual({ isOk: true, data: 0 });

    const changed = await adapter.update('view', 'account-view', { name: 'Changed' });
    expect(changed.isOk).toBe(true);
    await adapter.upsert('view', { ...(changed.isOk ? changed.data : {}), id: 'own', name: 'Own' });
    confirm.mockResolvedValueOnce(false);
    expect(await fill(true)).toEqual([]);
    expect(await adapter.get('view', 'account-view')).toMatchObject({ data: { name: 'Changed' } });

    await fill(true);
    expect(await adapter.get('view', 'account-view')).not.toMatchObject({
      data: { name: 'Changed' },
    });
    expect((await adapter.get('view', 'own')).isOk).toBe(false);
  });
});

describe('the application with MongoDB', () => {
  let server: ITestServer;

  beforeEach(async () => {
    await fill();
    server = await startTestServer({ storage });
  });

  afterEach(async () => {
    await server.stop();
  });

  const send = async (method: string, url: string, body?: unknown): Promise<unknown> => {
    const { status, body: answer } = await server.request(USER_ID, method, `/api/v1${url}`, body);
    return { status, body: answer };
  };

  it('answers like with the JSON files, and saves, refuses and deletes records', async () => {
    const urls = [
      '/menu',
      '/view/account-view/acc_67890',
      '/view/account-list-view/records?sort=-name&limit=2',
      `/view/account-list-view/records?query=${encodeURIComponent('name=contains=a')}`,
      '/view/account-list-view/acc_67890/neighbours?sort=name',
      '/view/account-view/acc_67890/linked/account-contact-list',
      '/view/contact-main-view/choices/accountId?query=a',
      '/view/unknown',
    ];
    const answers = await Promise.all(
      urls.map(async (url) => [url, await send('GET', url)] as const),
    );
    // WHY only now: both servers use the same container.
    await server.stop();
    const json = await startTestServer({ storage: new DataStorage({ DATA_SOURCE: 'json' }) });
    for (const [url, answer] of answers) {
      expect([url, answer]).toMatchObject([url, { status: url === '/view/unknown' ? 404 : 200 }]);
      expect([url, answer]).toEqual([url, await json.request(USER_ID, 'GET', `/api/v1${url}`)]);
    }
    await json.stop();

    // The same rows, now changed.
    server = await startTestServer({ storage });
    const url = '/view/account-view/acc_67890';
    const save = (value: string): Promise<unknown> =>
      send('PUT', url, {
        id: 'acc_67890',
        uiEntityItems: [{ uiAttributes: [{ id: 'name', value }] }],
      });
    expect(await save('Renamed')).toMatchObject({ status: 200 });
    expect(await save('')).toMatchObject({ status: 400 });
    const stored = await targets[0]!.adapter.get('account', 'acc_67890');
    expect(stored).toMatchObject({ data: { name: 'Renamed' } });
    expect(await send('DELETE', url)).toMatchObject({ status: 204 });
    expect(await send('GET', url)).toMatchObject({ status: 404 });
    const records = await send('GET', '/view/account-list-view/records');
    expect(records).toMatchObject({ status: 200 });
    expect(JSON.stringify(records)).not.toContain('acc_67890');
  });
});
