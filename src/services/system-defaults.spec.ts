import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';

import { EntitySchemas } from './data/entity-schemas.ts';
import { GenericDataSourceService } from './data/generic-data-source.service.ts';
import { LocalJsonAdapter } from './data/local-json.adapter.ts';
import { DEFAULT_ROWS, ensureSystemDefaults } from './system-defaults.ts';

const schemas = EntitySchemas.fromFile('openapi.yaml');

let folder: string;
let dataSource: GenericDataSourceService;

beforeEach(async () => {
  folder = await mkdtemp(path.join(tmpdir(), 'defaults-'));
  dataSource = new GenericDataSourceService(
    new LocalJsonAdapter({ examples: folder, data: folder }),
    schemas,
  );
});

afterEach(async () => {
  await rm(folder, { recursive: true, force: true });
});

describe('ensureSystemDefaults', () => {
  it('creates each row once and keeps changes', async () => {
    await ensureSystemDefaults(dataSource);
    await dataSource.update('organization', 'default-organization', { name: 'Acme' });
    await ensureSystemDefaults(dataSource);
    expect(await dataSource.find('organization')).toMatchObject({
      isOk: true,
      data: [{ id: 'default-organization', name: 'Acme' }],
    });
    expect(await dataSource.count('role')).toEqual({ isOk: true, data: 2 });
  });

  it('creates every row that a user from before this feature needs', async () => {
    await ensureSystemDefaults(dataSource);
    const user = schemas.parse('user', { id: 'github_1', name: 'A', login: 'a' });
    if (!user.isOk) throw new Error('The user is not valid');
    const references = schemas.getReferences('user');
    expect(references).toHaveLength(4);
    for (const [field, target] of references) {
      expect(await dataSource.get(target, String(user.data[field]))).toMatchObject({ isOk: true });
    }
  });
});

describe('the default responsibility', () => {
  const read = (): Promise<unknown> => dataSource.get('responsibility', 'default-responsibility');

  it('opens all views, also if its row is older than this field', async () => {
    await dataSource.create('responsibility', { id: 'default-responsibility', name: 'Old' });
    await ensureSystemDefaults(dataSource);
    expect(await read()).toMatchObject({ data: { name: 'Old', hasAllViews: true } });
  });

  it('stays limited if an administrator limits it', async () => {
    await ensureSystemDefaults(dataSource);
    await dataSource.update('responsibility', 'default-responsibility', { hasAllViews: false });
    await ensureSystemDefaults(dataSource);
    expect(await read()).toMatchObject({ data: { hasAllViews: false } });
  });
});

describe('system tables', () => {
  it('are all tables with settings, and no business data', () => {
    const tables = [
      ...DEFAULT_ROWS.map(([entityType]) => entityType),
      'user',
      'responsibility_view',
      'business_model_object',
      'view',
      'view_template_slot',
      'view_item',
      'view_item_control',
      'entity_event',
    ];
    expect(tables.filter((table) => !schemas.isSystem(table))).toEqual([]);
    expect(
      ['account', 'address', 'account_address', 'x'].filter((t) => schemas.isSystem(t)),
    ).toEqual([]);
  });
});
