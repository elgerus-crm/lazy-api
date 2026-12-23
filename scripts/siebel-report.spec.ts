import { readFile } from 'node:fs/promises';

import { describe, expect, it } from '@jest/globals';

import { readSiebelInput, renderSiebelReport } from './siebel-report.ts';

const TABLE = { 'x-area': 'Parties', required: [] };

const INPUT = {
  siebel: {
    components: {
      schemas: {
        SiebelParty: {
          ...TABLE,
          description: 'Base',
          'x-table': 'S_PARTY',
          properties: { id: { 'x-column': 'ROW_ID' }, entityType: {} },
        },
        SiebelContact: {
          ...TABLE,
          description: 'People',
          'x-table': 'S_CONTACT',
          required: ['parRowId'],
          properties: {
            parRowId: { 'x-column': 'PAR_ROW_ID', 'x-references': 'siebel_party' },
            email: { 'x-column': 'EMAIL_ADDR', 'x-unconfirmed': true, description: 'Email' },
          },
        },
      },
    },
  },
  shared: { components: { schemas: { Person: { 'x-based-on': ['Siebel Contact (S_CONTACT)'] } } } },
};

describe('renderSiebelReport', () => {
  const report = renderSiebelReport(INPUT);

  it('lists the tables with their counterparts', () => {
    expect(report).toContain('**2 tables** in 1 areas and 1 references');
    expect(report).toContain(
      '| `S_CONTACT` | [SiebelContact](entities/siebel-contact.entity.md) | People | Person |',
    );
  });

  it('draws references with the names of the tables, and marks unconfirmed columns', () => {
    expect(report).toContain('    S_PARTY ||--o{ S_CONTACT : PAR_ROW_ID');
    expect(report).toContain('| `EMAIL_ADDR` (?) | `email` | - | Email |');
    expect(report).toContain('**1 of 3\ncolumns**');
  });
});

it('docs/siebel/data-model-report.md is up to date', async () => {
  const current = await readFile('docs/siebel/data-model-report.md', 'utf8');
  expect(current).toBe(renderSiebelReport(await readSiebelInput('.')));
});
