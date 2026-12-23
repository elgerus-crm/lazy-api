import { readdirSync, readFileSync } from 'node:fs';

import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';

import type { IUiView } from '@api/model/entity/ui-view.entity.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import { EntitySchemas } from '@api/services/data/entity-schemas.ts';
import { startTestServer, USER_ID } from './testing/test-server.ts';
import type { ITestResponse, ITestServer } from './testing/test-server.ts';

type Row = Record<string, unknown> & { id: string; name: string };
type Values = [name: string, value: string][];

const FOLDER = 'models/siebel/examples';
const schemas = EntitySchemas.fromFile('models/siebel/openapi.yaml', 'openapi.yaml');
const TABLES = new Map(
  readdirSync(FOLDER).map((file) => [
    file.replace('.json', ''),
    JSON.parse(readFileSync(`${FOLDER}/${file}`, 'utf8')) as Row[],
  ]),
);
const rowsOf = (type: string): Row[] => TABLES.get(type) ?? [];
const sum = (rows: Row[], field: string): number =>
  rows.reduce((total, row) => total + Number(row[field] ?? 0), 0);

const MAIN_TYPES = new Map(
  rowsOf('business_model_object').map(({ id, main }) => [id, String(main)]),
);
const VIEWS = rowsOf('view').map(({ id, object }) => ({
  id,
  type: MAIN_TYPES.get((object as { id: string }).id) ?? '',
}));

describe('Siebel example rows', () => {
  it('fit their schemas and have different ids', () => {
    for (const [type, rows] of TABLES) {
      expect(rows.map((row) => schemas.parse(type, row)).filter(({ isOk }) => !isOk)).toEqual([]);
      expect(new Set(rows.map(({ id }) => id)).size).toBe(rows.length);
    }
  });

  it('refer only to rows that exist', () => {
    const wrong = [...TABLES].flatMap(([type, rows]) =>
      schemas.getReferences(type).flatMap(([field, target]) =>
        rows
          .filter((row) => row[field] !== undefined)
          .filter((row) => !rowsOf(target).some(({ id }) => id === row[field]))
          .map(({ id }) => `${type} ${id}: ${field}`),
      ),
    );
    expect(wrong).toEqual([]);
  });

  it('extend a party with the same id', () => {
    const extensions = [...TABLES.keys()].filter((type) =>
      schemas.getReferences(type).some(([field]) => field === 'parRowId'),
    );
    expect(extensions).toHaveLength(7);
    for (const { id, parRowId } of extensions.flatMap(rowsOf)) expect(parRowId).toBe(id);
  });

  it('have invoices and quantities that add up', () => {
    for (const { id, totalAmount } of rowsOf('siebel_invoice')) {
      const items = rowsOf('siebel_invoice_item').filter(({ invoiceId }) => invoiceId === id);
      expect(totalAmount).toBeCloseTo(sum(items, 'itemAmount'), 2);
    }
    for (const { id, productId, locationId } of rowsOf('siebel_prod_invloc')) {
      const moves = rowsOf('siebel_inv_txn').filter((move) => move.productId === productId);
      const arrived = moves.filter((move) => move.destinationLocationId === locationId);
      const left = moves.filter((move) => move.sourceLocationId === locationId);
      const stock = rowsOf('siebel_prod_inv').filter((row) => row.productLocationId === id);
      expect(sum(stock, 'quantity')).toBe(sum(arrived, 'quantity') - sum(left, 'quantity'));
    }
  });
});

describe('Siebel views', () => {
  let server: ITestServer;
  const request = (method: string, path: string, body?: unknown): Promise<ITestResponse> =>
    server.request(USER_ID, method, `/api/v1${path}`, body);

  function getItem({ body }: ITestResponse, type: string): { id: string; values: Values } {
    const item = (body as EntityData<IUiView>).entityObject[type]?.uiEntityItems[0];
    if (item === undefined) throw new Error(`No ${type} in ${JSON.stringify(body)}`);
    return { id: item.id, values: item.uiAttributes.map(({ id, value }) => [id, value]) };
  }
  const toBody = (values: Values, id?: string): object => ({
    id,
    uiEntityItems: [{ uiAttributes: values.map(([name, value]) => ({ id: name, value })) }],
  });

  beforeAll(async () => {
    server = await startTestServer();
  });

  afterAll(async () => {
    await server.stop();
  });

  it('exist twice for each of the 48 tables', () => {
    const types = [...TABLES.keys()].filter((type) => type.startsWith('siebel_'));
    expect(types).toHaveLength(48);
    expect(VIEWS.map(({ type }) => type).sort()).toEqual([...types, ...types].sort());
  });

  it.each(VIEWS)('$id lists, reads, creates and changes a record', async ({ id, type }) => {
    const path = `/model/siebel/view/${id}`;
    const list = await request('GET', `${path}/records`);
    expect(list).toMatchObject({ status: 200, body: { canCreate: true } });
    const first = getItem(list, type);
    const read = await request('GET', `${path}/${first.id}`);
    expect(read.status).toBe(200);
    const { values } = getItem(read, type);

    const saved = await request('PUT', `${path}/${first.id}`, toBody(values, first.id));
    expect(saved.status).toBe(200);
    expect(getItem(saved, type).values).toEqual(values);

    // A new record is entered in the view that opens the rows.
    if (!id.endsWith('main-view')) return;
    const created = await request('POST', path, toBody(values));
    expect(created.status).toBe(201);
    expect(getItem(created, type).values).toEqual(values);
  });

  it('are separate from the views and records of the application', async () => {
    expect((await request('GET', '/view/org-ext-list-view/records')).status).toBe(404);
    expect((await request('GET', '/model/siebel/view/account-view/records')).status).toBe(404);
    expect((await request('GET', '/model/other/view/org-ext-list-view')).body).toEqual({
      code: 404,
      message: 'Data model not found',
    });
    // Metadata tables are system tables, also in this model.
    expect(schemas.has('account')).toBe(false);
    expect(schemas.isSystem('view')).toBe(true);
    expect(await server.dataSource.count('siebel_org_ext')).toMatchObject({ isOk: false });
  });

  it('need a signed-in user', async () => {
    const path = '/api/v1/model/siebel/view/org-ext-list-view';
    expect((await server.request(undefined, 'GET', path)).status).toBe(401);
  });

  it('are in the menu with the name of the model and their area', async () => {
    const { body } = await request('GET', '/menu');
    const entries = (body as { id: string; group?: string; model?: object }[]).filter(
      ({ model }) => model !== undefined,
    );
    expect(entries).toHaveLength(48);
    expect(entries[0]).toMatchObject({
      id: 'party-list-view',
      group: 'Parties',
      model: { id: 'siebel', name: 'Siebel' },
    });
  });
});

it('a model cannot repeat a schema of the application', () => {
  const spec = { components: { schemas: { Account: {} } } };
  expect(() => new EntitySchemas(spec, spec)).toThrow('Account');
});
