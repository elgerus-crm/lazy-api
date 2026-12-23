import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

import { describe, expect, it } from '@jest/globals';

import { describeProblems } from '@api/model/metadata/general/problem.ts';
import { EntitySchemas } from './entity-schemas.ts';

const schemas = EntitySchemas.fromFile('openapi.yaml');

const ACCOUNT = {
  id: '1',
  name: 'Acme',
  email: 'a@example.com',
  status: 'active',
  isActive: true,
  createdAt: '2026-01-15T09:30:00Z',
};

const ADDRESS = { id: 'a', name: 'Office', street: 'Gran Via 1', city: 'Bilbao', country: 'ES' };

describe('EntitySchemas', () => {
  it('knows stored entities only', () => {
    expect(['account', 'view_item'].map((type) => schemas.has(type))).toEqual([true, true]);
    expect(
      ['ui_view', 'entity_metadata', 'error', 'account_status', 'Account', '../account'].filter(
        (type) => schemas.has(type),
      ),
    ).toEqual([]);
  });

  it('accepts every example table', async () => {
    const files = (await readdir('examples')).filter((file) => file !== 'ui-view.json');
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      const rows = JSON.parse(await readFile(path.join('examples', file), 'utf8')) as unknown[];
      const entityType = path.basename(file, '.json');
      expect(rows.map((row) => schemas.parse(entityType, row)).filter((row) => !row.isOk)).toEqual(
        [],
      );
    }
  });

  it('adds the type and attributes, also in nested entities', () => {
    expect(schemas.parse('account', { ...ACCOUNT, address: ADDRESS })).toMatchObject({
      isOk: true,
      data: {
        entityType: 'account',
        attributes: {},
        address: { entityType: 'address', attributes: {} },
      },
    });
  });

  it.each([
    ['a missing field', { email: undefined }, 'email: is required'],
    ['a wrong format', { email: 'x' }, 'email: Invalid email address'],
    ['a blank name', { name: '  ' }, 'name: must not be blank'],
    ['a value outside a list', { status: 'new' }, 'status: '],
    ['a wrong date', { createdAt: 'today' }, 'createdAt: '],
    ['a wrong type', { isActive: 'yes' }, 'isActive: '],
    ['a number below its minimum', { employeeCount: -1 }, 'employeeCount: '],
    ['a fraction instead of an integer', { employeeCount: 1.5 }, 'employeeCount: '],
    ['a wrong list item', { tags: [1] }, 'tags.0: '],
    ['a wrong nested value', { address: { ...ADDRESS, country: 'ESP' } }, 'address.country: '],
    ['another entity type', { entityType: 'address' }, 'entityType: '],
  ])('rejects %s', (_case, change, message) => {
    const result = schemas.parse('account', { ...ACCOUNT, ...change });
    expect(result.isOk || describeProblems(result.error)).toContain(message);
  });

  it('accepts null only where the description allows it', () => {
    expect(schemas.parse('account', { ...ACCOUNT, phone: null }).isOk).toBe(true);
    expect(schemas.parse('account', { ...ACCOUNT, tags: null }).isOk).toBe(false);
  });

  it('checks single fields', () => {
    expect(schemas.parseField('account', 'email', 'b@example.com')).toEqual({
      isOk: true,
      data: 'b@example.com',
    });
    expect(schemas.parseField('account', 'email', 'x')).toEqual({
      isOk: false,
      error: [{ field: 'email', message: 'Invalid email address' }],
    });
    for (const field of ['unknown', 'constructor']) {
      expect(schemas.parseField('account', field, 'x').isOk).toBe(false);
    }
  });

  it.each([
    ['name', 'string'],
    ['status', 'string'],
    ['tags', 'string'],
    ['createdAt', 'date'],
    ['creditLimit', 'number'],
    ['isActive', 'boolean'],
    ['address.city', 'string'],
    ['address', undefined],
    ['address.unknown', undefined],
    ['name.length', undefined],
  ])('gives the kind of %s', (field, kind) => {
    expect(schemas.getFieldKind('account', field.split('.'))).toBe(kind);
  });

  it('names the file that it cannot read', () => {
    expect(() => EntitySchemas.fromFile('missing.yaml')).toThrow('missing.yaml');
  });
});
