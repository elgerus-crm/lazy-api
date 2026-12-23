import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';

import { EntitySchemas } from './entity-schemas.ts';
import { GenericDataSourceService } from './generic-data-source.service.ts';
import { LocalJsonAdapter } from './local-json.adapter.ts';

const schemas = EntitySchemas.fromFile('openapi.yaml');

const ADDRESS = { id: 'a', name: 'Office', street: 'Gran Via 1', city: 'Bilbao', country: 'ES' };

let folder: string;
let service: GenericDataSourceService;

beforeEach(async () => {
  folder = await mkdtemp(path.join(tmpdir(), 'data-source-'));
  service = new GenericDataSourceService(
    new LocalJsonAdapter({ examples: folder, data: folder }),
    schemas,
  );
});

afterEach(async () => {
  await rm(folder, { recursive: true, force: true });
});

describe('GenericDataSourceService', () => {
  it('creates, changes, replaces and finds an entity', async () => {
    const complete = { ...ADDRESS, entityType: 'address', attributes: {} };
    expect(await service.create('address', ADDRESS)).toEqual({ isOk: true, data: complete });
    expect(await service.update('address', 'a', { city: 'Madrid' })).toEqual({
      isOk: true,
      data: { ...complete, city: 'Madrid' },
    });
    expect(await service.find('address', { filter: 'city==Madrid' })).toMatchObject({
      data: [{ id: 'a' }],
    });
    expect(await service.upsert('address', ADDRESS)).toEqual({ isOk: true, data: complete });
    expect(await service.get('address', 'a')).toEqual({ isOk: true, data: complete });
  });

  it('rejects an unknown type in every method', async () => {
    const results = await Promise.all([
      service.find('ui_view'),
      service.get('ui_view', '1'),
      service.create('ui_view', {}),
      service.update('ui_view', '1', {}),
      service.upsert('ui_view', {}),
    ]);
    expect(results.map((result) => result.isOk || result.error.code)).toEqual(
      Array(5).fill('unknown_type'),
    );
  });

  it('stores no invalid data', async () => {
    const invalid = { isOk: false, error: { code: 'invalid_data' } };
    expect(await service.create('address', { ...ADDRESS, country: 'ESP' })).toMatchObject(invalid);
    expect(await service.upsert('address', { id: 'a' })).toMatchObject(invalid);
    expect(await service.find('address')).toEqual({ isOk: true, data: [] });

    await service.create('address', ADDRESS);
    for (const changes of [{ country: 'ESP' }, { unknown: 1 }, { id: 'b' }, { entityType: 'x' }]) {
      expect(await service.update('address', 'a', changes)).toMatchObject(invalid);
    }
    expect(await service.get('address', 'a')).toMatchObject({ data: ADDRESS });
  });

  it.each([
    [{ filter: 'unknown==1' }],
    [{ filter: 'city=like=B' }],
    [{ offset: -1 }],
    [{ limit: 0 }],
    [{ limit: 1.5 }],
  ])('rejects the query %j', async (query) => {
    expect(await service.find('address', query)).toMatchObject({
      isOk: false,
      error: { code: 'invalid_query' },
    });
  });

  it('reports a stored row that does not match its description', async () => {
    await writeFile(path.join(folder, 'address.json'), '[{"id":"a","name":"Office"}]');
    const error = { isOk: false, error: { code: 'storage_error' } };
    expect(await service.get('address', 'a')).toMatchObject(error);
    expect(await service.find('address')).toMatchObject(error);
  });
});
