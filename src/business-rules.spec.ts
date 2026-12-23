import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';

import { startTestServer, USER_ID } from './testing/test-server.ts';
import type { ITestResponse, ITestServer } from './testing/test-server.ts';

let server: ITestServer;

beforeEach(async () => {
  server = await startTestServer();
});

afterEach(async () => {
  await server.stop();
});

async function findId(table: string, field: string, value: string): Promise<string> {
  const rows = await server.dataSource.find(table);
  const row = rows.isOk ? rows.data.find((candidate) => candidate[field] === value) : undefined;
  if (row === undefined) throw new Error(`No ${table} with ${field} ${value}`);
  return row.id;
}

function save(view: string, id: string, values: Record<string, string>): Promise<ITestResponse> {
  const uiAttributes = Object.entries(values).map(([name, value]) => ({ id: name, value }));
  const body = { id, uiEntityItems: [{ uiAttributes }] };
  return server.request(USER_ID, 'PUT', `/api/v1/view/${view}/${id}`, body);
}

describe('saving a record that breaks a rule', () => {
  // Some limits, such as those of amounts and discounts, come from openapi.yaml.
  it.each([
    [
      'an invoice due before its date',
      ['invoice', 'invoiceDate', '2026-06-01'],
      { dueDate: '2026-05-31' },
      'dueDate',
    ],
    [
      'an invoice date moved behind the due date',
      ['invoice', 'invoiceDate', '2026-06-01'],
      { invoiceDate: '2026-07-02' },
      'dueDate',
    ],
    [
      'a negative amount',
      ['invoice', 'invoiceDate', '2026-06-01'],
      { totalAmount: '-1' },
      'totalAmount',
    ],
    [
      'a converted lead without its account',
      ['lead', 'status', 'converted'],
      { convertedAccountId: '' },
      'convertedAccountId',
    ],
    ['a wrong email address', ['lead', 'status', 'converted'], { email: 'nobody' }, 'email'],
    [
      'a movement within one warehouse',
      ['stock_movement', 'movementType', 'transfer'],
      { targetWarehouseId: 'whs_1' },
      'targetWarehouseId',
    ],
    [
      'a movement of nothing',
      ['stock_movement', 'movementType', 'transfer'],
      { quantity: '0' },
      'quantity',
    ],
  ] as const)('refuses %s', async (_case, [table, key, value], values, field) => {
    const id = await findId(table, key, value);
    const { status, body } = await save(`${table.replace('_', '-')}-main-view`, id, values);
    expect({ status, body }).toMatchObject({ status: 400, body: { errors: [{ field }] } });
    expect((body as { errors: unknown[] }).errors).toHaveLength(1);
  });

  it.each([['0'], ['-1']])('refuses the quantity %s in a quote line', async (quantity) => {
    const id = await findId('quote_line', 'entityType', 'quote_line');
    const { status, body } = await save('quote-line-main-view', id, { quantity });
    expect({ status, body }).toMatchObject({
      status: 400,
      body: { errors: [{ field: 'quantity' }] },
    });
  });

  it('refuses a discount above 100', async () => {
    const id = await findId('quote_line', 'entityType', 'quote_line');
    const { status, body } = await save('quote-line-main-view', id, { discountPercent: '101' });
    expect({ status, body }).toMatchObject({
      status: 400,
      body: { errors: [{ field: 'discountPercent' }] },
    });
  });

  it('accepts both dates when they change together', async () => {
    const id = await findId('invoice', 'invoiceDate', '2026-06-01');
    const { status } = await save('invoice-main-view', id, {
      invoiceDate: '2026-08-01',
      dueDate: '2026-08-31',
    });
    expect(status).toBe(200);
  });
});
