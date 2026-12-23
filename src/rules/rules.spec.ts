import { readFile } from 'node:fs/promises';

import { describe, expect, it } from '@jest/globals';

import type { EntityRow } from '@api/model/metadata/general/entity-row.ts';
import type { EventRow } from './entity-business-logic.service.ts';
import { runRules } from './entity-business-logic.service.ts';
import { getRule } from './rules.ts';

async function readExamples<T>(table: string): Promise<T[]> {
  return JSON.parse(await readFile(`examples/${table}.json`, 'utf8')) as T[];
}

const LINES = ['contract', 'invoice', 'opportunity', 'purchase_order', 'quote', 'sales_order'];

/** Entity, rule, start field, end field, message. */
const DATES = [
  ['quote', 'validityFollowsQuoteDate', 'quoteDate', 'validUntil', 'quote date'],
  ['contract', 'endFollowsStart', 'startDate', 'endDate', 'start date'],
  ['project', 'endFollowsStart', 'startDate', 'endDate', 'start date'],
  ['price_list', 'endFollowsStart', 'validFrom', 'validUntil', 'first day'],
  ['sales_order', 'deliveryFollowsOrder', 'orderDate', 'requestedDeliveryDate', 'order date'],
  ['purchase_order', 'deliveryFollowsOrder', 'orderDate', 'expectedDate', 'order date'],
  ['invoice', 'dueDateFollowsInvoiceDate', 'invoiceDate', 'dueDate', 'invoice date'],
] as const;

function check(entityType: string, rule: string, fields: object): unknown {
  return getRule(entityType, rule)?.({ id: '1', name: 'One', entityType, ...fields });
}

describe('rules for dates', () => {
  it.each(DATES)('checks the dates of %s', (entity, rule, start, end, label) => {
    const run = (from?: string, until?: string): unknown =>
      check(entity, rule, { [start]: from, [end]: until });
    expect(run('2026-05-02', '2026-05-01')).toEqual([
      { field: end, message: `cannot be before the ${label}` },
    ]);
    expect(run('2026-05-01', '2026-05-01')).toEqual([]);
    expect(run('2026-05-01', '2026-10-01')).toEqual([]);
    expect(run('2026-05-01')).toEqual([]);
    expect(run(undefined, '2026-05-01')).toEqual([]);
  });
});

describe('rules for lines', () => {
  it.each(LINES)('needs a quantity above 0 in %s lines', (name) => {
    const run = (quantity: number): unknown =>
      check(`${name}_line`, 'quantityIsPositive', { quantity });
    expect(run(0)).toEqual([{ field: 'quantity', message: 'must be more than 0' }]);
    expect(run(0.5)).toEqual([]);
  });
});

describe('convertedNeedsAccount', () => {
  it.each([
    [{ status: 'converted' }, 1],
    [{ status: 'converted', convertedAccountId: 'acc_1' }, 0],
    [{ status: 'new' }, 0],
  ])('checks %j', (fields, count) => {
    expect(check('lead', 'convertedNeedsAccount', fields)).toHaveLength(count);
  });
});

describe('rules for stock movements', () => {
  it('needs a quantity, which may be negative', () => {
    const run = (quantity: number): unknown =>
      check('stock_movement', 'quantityIsNotZero', { quantity });
    expect(run(0)).toEqual([{ field: 'quantity', message: 'cannot be 0' }]);
    expect(run(-3)).toEqual([]);
  });

  it.each([
    [{ sourceWarehouseId: 'whs_1', targetWarehouseId: 'whs_1' }, 1],
    [{ sourceWarehouseId: 'whs_1', targetWarehouseId: 'whs_2' }, 0],
    [{ targetWarehouseId: 'whs_1' }, 0],
    [{}, 0],
  ])('checks the warehouses %j', (fields, count) => {
    expect(check('stock_movement', 'warehousesDiffer', fields)).toHaveLength(count);
  });
});

describe('the event table', () => {
  it('runs a rule for each field that the rule compares', async () => {
    const events = await readExamples<EventRow>('entity_event');
    for (const [entity, rule, start, end] of DATES) {
      const rows = events.filter((row) => row.targetEntity === entity && row.rule === rule);
      expect(rows.map(({ targetField }) => targetField)).toEqual([start, end]);
    }
  });

  it('has only rules that the examples follow', async () => {
    const events = await readExamples<EventRow>('entity_event');
    for (const entityType of new Set(events.map(({ targetEntity }) => targetEntity))) {
      const rows = await readExamples<EntityRow>(entityType);
      expect(rows.length).toBeGreaterThan(0);
      for (const row of rows) {
        expect([row.id, runRules(events, { ...row, entityType })]).toEqual([row.id, []]);
      }
    }
  });
});
