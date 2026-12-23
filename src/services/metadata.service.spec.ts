import { cp, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';

import { MetadataService } from './metadata.service.ts';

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
  await writeFile(path.join(folder, 'business-objects.json'), JSON.stringify([object]));
}

beforeEach(async () => {
  folder = await mkdtemp(path.join(tmpdir(), 'metadata-'));
  await cp(path.join(process.cwd(), 'examples'), folder, { recursive: true });
  service = new MetadataService({ examples: folder, data: folder });
});

afterEach(async () => {
  await rm(folder, { recursive: true, force: true });
});

describe('MetadataService', () => {
  it('loads the example tables and adds the entity types', async () => {
    const result = await service.load();
    if (!result.isOk) throw new Error(result.error.message);

    const { objects, views, templateSlots, viewItems, controls, entityType } = result.data;
    expect(entityType).toBe('entity_metadata');
    expect(
      [objects, views, templateSlots, viewItems, controls].map((table) => table[0]?.entityType),
    ).toEqual([
      'business_model_object',
      'view',
      'view_template_slot',
      'view_item',
      'view_item_control',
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

  it('reports a missing table and an invalid row', async () => {
    await writeFile(path.join(folder, 'template-slots.json'), '[{"id":"1","name":"Slot"}]');
    expect(await service.load()).toMatchObject({ isOk: false, error: { code: 'storage_error' } });

    await rm(path.join(folder, 'template-slots.json'));
    expect(await service.load()).toMatchObject({ isOk: false, error: { code: 'file_not_found' } });
  });
});
