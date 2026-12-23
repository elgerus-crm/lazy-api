import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';

import { DEFAULT_ORGANIZATION } from './data-access.ts';
import type { DataAccess } from './data-access.ts';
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
  ).withAccess('all');
});

afterEach(async () => {
  await rm(folder, { recursive: true, force: true });
});

describe('GenericDataSourceService', () => {
  it('creates, changes, replaces and finds an entity', async () => {
    const complete = {
      ...ADDRESS,
      entityType: 'address',
      attributes: {},
      ownerOrganizationId: DEFAULT_ORGANIZATION,
    };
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

  describe('with the access of an organization', () => {
    const ACCESS: DataAccess = { own: 'north', visible: new Set(['north', 'south']) };
    const notFound = { isOk: false, error: { code: 'not_found' } };
    const getIds = async (access: DataAccess, filter?: string): Promise<string[]> => {
      const rows = await service.withAccess(access).find('address', { filter });
      if (!rows.isOk) throw new Error(rows.error.message);
      return rows.data.map(({ id }) => id);
    };

    beforeEach(async () => {
      for (const ownerOrganizationId of ['north', 'south', 'west']) {
        await service.create('address', {
          ...ADDRESS,
          id: ownerOrganizationId,
          ownerOrganizationId,
        });
      }
    });

    it('finds only the records of visible organizations, whatever the filter says', async () => {
      expect(await getIds(ACCESS)).toEqual(['north', 'south']);
      expect(await getIds(ACCESS, 'id==north,id==west')).toEqual(['north']);
      expect(await service.withAccess(ACCESS).count('address')).toEqual({ isOk: true, data: 2 });
      expect(await getIds({ own: 'x', visible: new Set() })).toEqual([]);
    });

    it('neither reads nor changes another record, and says that it does not exist', async () => {
      const limited = service.withAccess(ACCESS);
      expect(await limited.get('address', 'west')).toMatchObject(notFound);
      expect(await limited.update('address', 'west', { city: 'X' })).toMatchObject(notFound);
      expect(await service.get('address', 'west')).toMatchObject({ data: { city: 'Bilbao' } });
      expect(await limited.update('address', 'south', { city: 'X' })).toMatchObject({ isOk: true });
    });

    it('gives a new record to the own organization, and nobody can change that', async () => {
      const limited = service.withAccess(ACCESS);
      const created = await limited.create('address', { ...ADDRESS, ownerOrganizationId: 'west' });
      expect(created).toMatchObject({ data: { ownerOrganizationId: 'north' } });
      const changes = { ownerOrganizationId: 'south' };
      expect(await limited.update('address', 'a', changes)).toMatchObject({
        error: { code: 'invalid_data' },
      });
      const nobody = service.withAccess({ own: 'x', visible: new Set() });
      expect(await nobody.create('address', { ...ADDRESS, id: 'b' })).toMatchObject({
        error: { code: 'invalid_data' },
      });
    });

    it('treats a stored record without an owner as one of the default organization', async () => {
      await writeFile(path.join(folder, 'address.json'), JSON.stringify([ADDRESS]));
      expect(await getIds(ACCESS)).toEqual([]);
      const access = { own: DEFAULT_ORGANIZATION, visible: new Set([DEFAULT_ORGANIZATION]) };
      expect(await getIds(access)).toEqual(['a']);
      expect(await service.withAccess(access).get('address', 'a')).toMatchObject({ isOk: true });
      expect(await service.withAccess(ACCESS).get('address', 'a')).toMatchObject(notFound);
    });

    it('fails without an access, but not for system tables', async () => {
      const base = new GenericDataSourceService(
        new LocalJsonAdapter({ examples: folder, data: folder }),
        schemas,
      );
      const message = 'address needs withAccess';
      await expect(base.find('address')).rejects.toThrow(message);
      await expect(base.count('address')).rejects.toThrow(message);
      await expect(base.get('address', 'a')).rejects.toThrow(message);
      await expect(base.create('address', ADDRESS)).rejects.toThrow(message);
      await expect(base.update('address', 'a', {})).rejects.toThrow(message);
      await expect(base.upsert('address', ADDRESS)).rejects.toThrow(message);
      expect(await base.find('role')).toEqual({ isOk: true, data: [] });
    });
  });
});
