import { cp, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';

import { EntitySchemas } from './data/entity-schemas.ts';
import { GenericDataSourceService } from './data/generic-data-source.service.ts';
import { LocalJsonAdapter } from './data/local-json.adapter.ts';
import { MetadataService } from './metadata.service.ts';

const schemas = EntitySchemas.fromFile('openapi.yaml');

const LINK = {
  id: 'link',
  name: 'Link',
  source: 'account',
  sourceField: 'id',
  target: 'address',
  targetField: 'id',
};

let folder: string;
let service: MetadataService;

async function writeObject(link: object): Promise<void> {
  const item = { id: 'addresses', name: 'Addresses', item: 'address', link };
  const object = { id: 'object', name: 'Object', main: 'account', items: [item] };
  await writeFile(path.join(folder, 'business_model_object.json'), JSON.stringify([object]));
}

beforeEach(async () => {
  folder = await mkdtemp(path.join(tmpdir(), 'metadata-'));
  await cp(path.join(process.cwd(), 'examples'), folder, { recursive: true });
  const adapter = new LocalJsonAdapter({ examples: folder, data: path.join(folder, 'data') });
  service = new MetadataService(new GenericDataSourceService(adapter, schemas));
});

afterEach(async () => {
  await rm(folder, { recursive: true, force: true });
});

describe('MetadataService', () => {
  it('loads the example tables and adds the entity types', async () => {
    const result = await service.load();
    if (!result.isOk) throw new Error(result.error.message);

    const { objects, views, templateSlots, viewItems, controls, events, entityType } = result.data;
    expect(entityType).toBe('entity_metadata');
    expect(
      [objects, views, templateSlots, viewItems, controls, events].map(
        (table) => table[0]?.entityType,
      ),
    ).toEqual([
      'business_model_object',
      'view',
      'view_template_slot',
      'view_item',
      'view_item_control',
      'entity_event',
    ]);
  });

  it('accepts a direct link and a complete many-to-many link', async () => {
    await writeObject(LINK);
    expect((await service.load()).isOk).toBe(true);

    await writeObject({
      ...LINK,
      intermediateEntity: 'account_address',
      intermediateSourceField: 'accountId',
      intermediateTargetField: 'addressId',
    });
    const result = await service.load();
    if (!result.isOk) throw new Error(result.error.message);
    expect(result.data.objects[0]?.items[0]).toMatchObject({
      entityType: 'business_model_object_item',
      link: { entityType: 'business_model_object_link', intermediateEntity: 'account_address' },
    });
  });

  it('rejects an incomplete many-to-many link', async () => {
    await writeObject({ ...LINK, intermediateEntity: 'account_address' });
    const result = await service.load();
    expect(result).toMatchObject({ isOk: false, error: { code: 'storage_error' } });
    expect(result.isOk || result.error.message).toContain('all three intermediate fields');
  });

  it('reports an invalid row, and treats a missing table as empty', async () => {
    await writeFile(path.join(folder, 'view_template_slot.json'), '[{"id":"1","name":"Slot"}]');
    expect(await service.load()).toMatchObject({ isOk: false, error: { code: 'storage_error' } });

    await rm(path.join(folder, 'view_template_slot.json'));
    expect(await service.load()).toMatchObject({ isOk: true, data: { templateSlots: [] } });
  });
});
