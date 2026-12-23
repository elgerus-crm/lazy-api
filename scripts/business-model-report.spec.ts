import { readFile } from 'node:fs/promises';

import { describe, expect, it } from '@jest/globals';

import { readReportInput, renderBusinessModelReport } from './business-model-report.ts';

const COMMON = { id: {}, name: {}, entityType: {}, attributes: {} };

const INPUT = {
  spec: {
    components: {
      schemas: {
        Order: {
          description: 'What a customer wants',
          'x-area': 'Sales',
          'x-based-on': ['Odoo sale.order'],
          required: ['customerId'],
          properties: {
            ...COMMON,
            customerId: { 'x-references': 'customer' },
            ownerId: { 'x-references': 'employee' },
          },
        },
        Customer: { description: 'Buyer', 'x-area': 'Customers', properties: COMMON },
        View: { description: 'Without an area', properties: COMMON },
      },
    },
  },
  objects: [{ id: 'order-object', name: 'Order', main: 'order' }],
  views: [
    {
      id: 'order-list',
      name: 'Orders',
      object: { id: 'order-object', name: 'Order' },
      viewUiTemplate: { id: 'list', name: 'List' },
    },
  ],
  slots: [
    { name: 'Rows', template: { id: 'list', name: 'List' }, slotNumber: 1, row: 1, columnSpan: 12 },
  ],
};

describe('renderBusinessModelReport', () => {
  const report = renderBusinessModelReport(INPUT);

  it('describes each entity with an area, in the order of the areas', () => {
    expect(report).toContain('**2 entities** in 2 areas, with 2 references');
    expect(report).toContain(
      '| [Order](entities/order.entity.md) | What a customer wants | 2 | Odoo sale.order |',
    );
    expect(report.indexOf('### Customers')).toBeLessThan(report.indexOf('### Sales'));
    expect(report).not.toContain('Without an area');
  });

  it('draws required and optional references, and entities without any', () => {
    expect(report).toContain('    customer ||--o{ order : customerId');
    expect(report).toContain('    employee |o--o{ order : ownerId');
    expect(report).toContain('erDiagram\n    customer\n');
  });

  it('lists the views and templates', () => {
    expect(report).toContain('| Order | `order-list` (menu) | `list` |');
    expect(report).toContain('| Customer | - | - |');
    expect(report).toContain('| `list` | 1 | 1. Rows (row 1, 12 of 12) |');
  });
});

it('docs/business-model-report.md is up to date', async () => {
  const current = await readFile('docs/business-model-report.md', 'utf8');
  expect(current).toBe(renderBusinessModelReport(await readReportInput('.')));
});
