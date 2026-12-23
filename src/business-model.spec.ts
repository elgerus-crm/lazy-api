import { readdirSync, readFileSync } from 'node:fs';

import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';

import type { IUiView } from '@api/model/entity/ui-view.entity.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import { EntitySchemas } from '@api/services/data/entity-schemas.ts';
import { startTestServer, USER_ID } from './testing/test-server.ts';
import type { ITestResponse, ITestServer } from './testing/test-server.ts';

type Row = Record<string, unknown> & { id: string; name: string };

interface IViewRow {
  id: string;
  object?: { id: string };
}

const schemas = EntitySchemas.fromFile('openapi.yaml');
const readRows = (type: string): Row[] =>
  JSON.parse(readFileSync(`examples/${type}.json`, 'utf8')) as Row[];
const TABLES = new Map(
  readdirSync('examples')
    .map((file) => file.replace('.json', ''))
    .filter((type) => schemas.has(type))
    .map((type) => [type, readRows(type)]),
);
const rowsOf = (type: string): Row[] => TABLES.get(type) ?? [];
const sum = (rows: Row[], field: string): number =>
  rows.reduce((total, row) => total + Number(row[field] ?? 0), 0);

const MAIN_TYPES = new Map(
  rowsOf('business_model_object').map(({ id, main }) => [id, String(main)]),
);
const VIEWS = (rowsOf('view') as unknown as IViewRow[]).flatMap(({ id, object }) => {
  const type = MAIN_TYPES.get(object?.id ?? '');
  return type === undefined || schemas.isSystem(type) ? [] : [{ id, type }];
});

describe('example rows', () => {
  it('have different ids in each table', () => {
    for (const rows of TABLES.values()) {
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

  it.each([
    ['quote', 'quote_line', 'quoteId'],
    ['sales_order', 'sales_order_line', 'salesOrderId'],
    ['purchase_order', 'purchase_order_line', 'purchaseOrderId'],
    ['invoice', 'invoice_line', 'invoiceId'],
  ])('add up in each %s', (type, lineType, field) => {
    for (const document of rowsOf(type)) {
      const lines = rowsOf(lineType).filter((line) => line[field] === document.id);
      expect(lines.length).toBeGreaterThan(0);
      for (const line of lines) {
        const price = Number(line.quantity) * Number(line.unitPrice);
        const amount = price * (1 - Number(line.discountPercent) / 100);
        expect(line.lineAmount).toBeCloseTo(amount, 2);
      }
      const subtotal = sum(lines, 'lineAmount');
      expect(document.subtotalAmount).toBeCloseTo(subtotal, 2);
      expect(document.totalAmount).toBeCloseTo(subtotal + Number(document.taxAmount), 2);
    }
  });

  it('add up in each contract', () => {
    for (const contract of rowsOf('contract')) {
      const lines = rowsOf('contract_line').filter(({ contractId }) => contractId === contract.id);
      expect(contract.amount).toBeCloseTo(sum(lines, 'lineAmount'), 2);
    }
  });

  it('have payments that match the invoices', () => {
    for (const invoice of rowsOf('invoice')) {
      const payments = rowsOf('payment').filter(({ invoiceId }) => invoiceId === invoice.id);
      expect(invoice.paidAmount).toBeCloseTo(sum(payments, 'amount'), 2);
      expect(invoice.openAmount).toBeCloseTo(
        Number(invoice.totalAmount) - Number(invoice.paidAmount),
        2,
      );
    }
  });

  it('have stock levels that match the movements', () => {
    for (const { productId, warehouseId, ...level } of rowsOf('stock_level')) {
      const moves = rowsOf('stock_movement').filter((move) => move.productId === productId);
      const arrived = moves.filter(({ targetWarehouseId }) => targetWarehouseId === warehouseId);
      const left = moves.filter(({ sourceWarehouseId }) => sourceWarehouseId === warehouseId);
      expect(level.onHandQuantity).toBe(sum(arrived, 'quantity') - sum(left, 'quantity'));
      expect(level.availableQuantity).toBe(
        Number(level.onHandQuantity) - Number(level.reservedQuantity),
      );
    }
  });
});

describe('business views', () => {
  let server: ITestServer;
  const request = (method: string, path: string, body?: unknown): Promise<ITestResponse> =>
    server.request(USER_ID, method, `/api/v1/view/${path}`, body);

  function getItem(
    { body }: ITestResponse,
    type: string,
  ): { id: string; values: [string, string][] } {
    const item = (body as EntityData<IUiView>).entityObject[type]?.uiEntityItems[0];
    if (item === undefined) throw new Error(`No ${type} in ${JSON.stringify(body)}`);
    return { id: item.id, values: item.uiAttributes.map(({ id, value }) => [id, value]) };
  }
  const toBody = (values: [string, string][], id?: string): object => ({
    id,
    uiEntityItems: [{ uiAttributes: values.map(([name, value]) => ({ id: name, value })) }],
  });

  beforeAll(async () => {
    server = await startTestServer();
  });

  afterAll(async () => {
    await server.stop();
  });

  it('exist for each entity with an area', () => {
    const shown = new Set(VIEWS.map(({ type }) => type));
    const hidden = [...TABLES.keys()].filter((type) => !schemas.isSystem(type) && !shown.has(type));
    // It only joins two tables.
    expect(hidden).toEqual(['account_address']);
  });

  it.each(VIEWS)('$id lists, reads, creates and changes a record', async ({ id, type }) => {
    const list = await request('GET', `${id}/records`);
    expect(list).toMatchObject({ status: 200, body: { canCreate: true } });
    const first = getItem(list, type);

    const read = await request('GET', `${id}/${first.id}`);
    expect(read.status).toBe(200);
    const { values } = getItem(read, type);

    const saved = await request('PUT', `${id}/${first.id}`, toBody(values, first.id));
    expect(saved).toMatchObject({ status: 200 });
    expect(getItem(saved, type).values).toEqual(values);

    // A list that opens its rows in another view creates them there.
    const items = Object.values((list.body as EntityData<IUiView>).viewItems);
    if (items.some(({ objectItem, openView }) => objectItem === undefined && openView)) return;
    // A new account is not active yet, so it cannot have a credit limit.
    const entered = values.filter(([name]) => name !== 'creditLimit');
    const created = await request('POST', id, toBody(entered));
    expect(created).toMatchObject({ status: 201 });
    expect(getItem(created, type).values).toEqual(expect.arrayContaining(entered));
  });
});
