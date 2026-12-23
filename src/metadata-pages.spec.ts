import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';

import type { IUiView } from '@api/model/entity/ui-view.entity.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import { MetadataService } from '@api/service/metadata.service.ts';
import { assertMetadata } from '@api/service/metadata-references.ts';
import { EntitySchemas } from '@api/service/data/entity-schemas.ts';
import { container } from 'tsyringe';
import { ADMINISTRATOR_ID, startTestServer, USER_ID } from './testing/test-server.ts';
import type { ITestResponse, ITestServer } from './testing/test-server.ts';

/** The page of each table with one of its rows. */
const PAGES = [
  ['system-business-model-object-main-view', 'account-object'],
  ['system-view-main-view', 'account-view'],
  ['system-view-template-slot-main-view', 'account-view-template-1'],
  ['system-view-item-main-view', 'account-contact-list'],
  ['system-view-item-control-main-view', 'accountEmailTextBox'],
  ['system-entity-event-main-view', 'account-status'],
] as const;
const SYSTEM = '/api/v1/system/view';
const METADATA = '/api/v1/metadata';

let server: ITestServer;

beforeEach(async () => {
  server = await startTestServer();
});

afterEach(async () => {
  await server.stop();
});

const send = (method: string, path: string, body?: unknown): Promise<ITestResponse> =>
  server.request(ADMINISTRATOR_ID, method, path, body);

function toBody(values: Record<string, string>, id?: string): object {
  const uiAttributes = Object.entries(values).map(([name, value]) => ({ id: name, value }));
  return { id, uiEntityItems: [{ uiAttributes }] };
}

const save = (page: string, id: string, values: Record<string, string>): Promise<ITestResponse> =>
  send('PUT', `${METADATA}/${page}/${id}`, toBody(values, id));

const create = (page: string, values: Record<string, string>): Promise<ITestResponse> =>
  send('POST', `${METADATA}/${page}`, toBody(values));

function getRows({ body }: ITestResponse): Record<string, string>[] {
  const [entity] = Object.values((body as EntityData<IUiView>).entityObject);
  return (entity?.uiEntityItems ?? []).map(({ uiAttributes }) =>
    Object.fromEntries(uiAttributes.map(({ id, value }) => [id, value])),
  );
}

/** What the server does when it starts. */
const start = (): Promise<void> =>
  assertMetadata(container.resolve(MetadataService), container.resolve(EntitySchemas));

describe('the pages of the metadata tables', () => {
  it.each(PAGES)(
    '%s shows a row with all its values, which can be saved as they are',
    async (page, id) => {
      const view = await send('GET', `${SYSTEM}/${page}/${id}`);
      expect(view).toMatchObject({ status: 200, body: { isMetadata: true, canCreate: true } });
      const [row = {}] = getRows(view);
      expect(row.id).toBe(id);
      // The id is unchanged, but it is not a value that can be saved.
      const values = Object.entries(row).filter(([name]) => name !== 'id');
      const saved = await save(page, id, Object.fromEntries(values));
      expect(saved).toMatchObject({ status: 200 });
      expect(getRows(saved)).toEqual([row]);
      await start();
    },
  );

  it('are only for administrators', async () => {
    const [page, id] = PAGES[1];
    const body = toBody({ name: 'X' }, id);
    for (const [method, path] of [
      ['PUT', `${METADATA}/${page}/${id}`],
      ['POST', `${METADATA}/${page}`],
    ] as const) {
      expect((await server.request(USER_ID, method, path, body)).status).toBe(403);
      expect((await server.request(undefined, method, path, body)).status).toBe(401);
    }
  });

  it('do not save in the way of the other system tables', async () => {
    const [page, id] = PAGES[1];
    const refused = { status: 409, body: { message: expect.stringContaining('Save metadata') } };
    expect(await send('PUT', `${SYSTEM}/${page}/${id}`, toBody({ name: 'X' }, id))).toMatchObject(
      refused,
    );
    expect(await send('POST', `${SYSTEM}/${page}`, toBody({ name: 'X' }))).toMatchObject(refused);
  });

  it('show the names of nested values in lists, and can search them', async () => {
    const path = `${SYSTEM}/system-view-item-control-view/records`;
    const query = encodeURIComponent('viewItem=contains="accountdetails"');
    const rows = getRows(await send('GET', `${path}?query=${query}`));
    expect(rows.length).toBeGreaterThan(2);
    expect(new Set(rows.map(({ viewItem }) => viewItem))).toEqual(new Set(['AccountDetails']));
    expect((await send('GET', `${path}?sort=viewItem`)).status).toBe(400);
  });
});

describe('saving metadata', () => {
  it('changes a screen at once', async () => {
    const saved = await save('system-view-item-control-main-view', 'accountEmailTextBox', {
      label: 'Mail address',
    });
    expect(saved.status).toBe(200);
    const { body } = await server.request(USER_ID, 'GET', '/api/v1/view/account-view/acc_67890');
    expect(JSON.stringify(body)).toContain('"label":"Mail address"');
  });

  it('stores nested values as they were, not as text', async () => {
    const reference = { id: 'account-list-template', name: 'Accounts' };
    await save('system-view-main-view', 'account-view', {
      viewUiTemplate: JSON.stringify(reference),
    });
    expect(await server.dataSource.get('view', 'account-view')).toMatchObject({
      data: { viewUiTemplate: reference },
    });
  });

  it('removes a value that may be missing', async () => {
    const saved = await save('system-view-item-main-view', 'account-contact-list', {
      openView: '',
    });
    expect(saved.status).toBe(200);
    const row = await server.dataSource.get('view_item', 'account-contact-list');
    expect(row.isOk && row.data.openView).toBeUndefined();
  });

  it.each([
    ['system-view-main-view', 'account-view', { object: '{"id":' }, 'object', 'is not valid JSON'],
    [
      'system-view-main-view',
      'account-view',
      { object: '{"id":"x"}' },
      'object',
      'name is required',
    ],
    [
      'system-view-main-view',
      'account-view',
      { viewUiTemplate: '' },
      'viewUiTemplate',
      'is required',
    ],
    [
      'system-business-model-object-main-view',
      'account-object',
      { items: '[{"id":"a","name":"A","item":"address"}]' },
      'items',
      '0.link is required',
    ],
    ['system-view-main-view', 'account-view', { id: 'other' }, 'id', 'cannot be changed'],
    [
      'system-entity-event-main-view',
      'account-status',
      { order: 'first' },
      'order',
      'must be a number',
    ],
  ])('names the field that is wrong in %s: %j', async (page, id, values, field, message) => {
    expect(await save(page, id, values)).toMatchObject({
      status: 400,
      body: { errors: [{ field, message }] },
    });
  });

  it.each([
    ['system-entity-event-main-view', 'account-status', { rule: 'x' }, 'unknown rule x'],
    [
      'system-view-item-control-main-view',
      'accountEmailTextBox',
      { attributeName: 'x' },
      'no field x',
    ],
    [
      'system-view-main-view',
      'account-view',
      { object: '{"id":"x","name":"X"}' },
      'unknown business object x',
    ],
    ['system-business-model-object-main-view', 'account-object', { main: 'x' }, 'unknown entity x'],
  ])('refuses a wrong reference in %s', async (page, id, values, message) => {
    const refused = await save(page, id, values);
    expect(refused.status).toBe(400);
    expect(JSON.stringify(refused.body)).toContain(message);
    await start();
  });

  it('creates a complete screen, row by row', async () => {
    const reference = (id: string): string => JSON.stringify({ id, name: id });
    const rows: [string, Record<string, string>][] = [
      [
        'system-business-model-object-main-view',
        { id: 'my-object', name: 'Mine', main: 'lead', items: '[]' },
      ],
      [
        'system-view-main-view',
        {
          id: 'my-view',
          name: 'My leads',
          viewType: 'main',
          object: reference('my-object'),
          viewUiTemplate: reference('my-template'),
        },
      ],
      [
        'system-view-template-slot-main-view',
        {
          id: 'my-slot',
          name: 'Main',
          template: reference('my-template'),
          slotNumber: '1',
          row: '1',
          column: '1',
          columnSpan: '12',
        },
      ],
      [
        'system-view-item-main-view',
        {
          id: 'my-form',
          name: 'Form',
          view: reference('my-view'),
          uiElement: reference('my-element'),
          slotNumber: '1',
        },
      ],
      [
        'system-view-item-control-main-view',
        {
          id: 'my-name',
          name: 'Name',
          viewItem: reference('my-form'),
          attributeName: 'name',
          controlType: 'text',
        },
      ],
    ];
    for (const [page, values] of rows) {
      const created = await create(page, values);
      expect([page, created.status]).toEqual([page, 201]);
      expect(getRows(created)).toMatchObject([{ id: values.id }]);
    }
    await start();
    const leads = await server.request(USER_ID, 'GET', '/api/v1/view/my-view/records');
    expect(getRows(leads).length).toBeGreaterThan(0);
    const again = await create('system-view-main-view', rows[1]![1]);
    expect(again.status).toBe(409);
  });

  it('needs a valid id for a new row', async () => {
    const values = { name: 'A', main: 'lead', items: '[]' };
    for (const id of ['', 'a b', 'records']) {
      expect(
        await create('system-business-model-object-main-view', { ...values, id }),
      ).toMatchObject({
        status: 400,
        body: { errors: [{ field: 'id' }] },
      });
    }
  });
});

describe('deleting metadata', () => {
  it('keeps a row that another one needs', async () => {
    const path = `${SYSTEM}/system-view-main-view/account-view`;
    expect((await send('GET', path)).body).toMatchObject({ canDelete: false });
    const refused = await send('DELETE', path);
    expect(refused).toMatchObject({ status: 409 });
    await start();
  });

  it('deletes a row that nothing needs', async () => {
    const path = `${SYSTEM}/system-view-item-control-main-view/accountEmailTextBox`;
    expect((await send('GET', path)).body).toMatchObject({ canDelete: true });
    expect((await send('DELETE', path)).status).toBe(204);
    await start();
  });
});
