import { cp, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';

import type { IBusinessModelObject } from '@api/model/entity/business-model-object.entity.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import type { EntityRow } from '@api/model/metadata/general/entity-row.ts';
import type { EntityMetadata } from '@api/model/metadata/model/entity.metadata.ts';
import { EntityBusinessLogicService } from '@api/rules/entity-business-logic.service.ts';
import { failWithProblems } from '../data/data-source.adapter.ts';
import type { EntityCheck } from '../data/data-source.adapter.ts';
import { EntitySchemas } from '../data/entity-schemas.ts';
import { GenericDataSourceService } from '../data/generic-data-source.service.ts';
import { LocalJsonAdapter } from '../data/local-json.adapter.ts';
import { MetadataService } from '../metadata.service.ts';
import { EntityLinkService, LINKED_LIMIT } from './entity-link.service.ts';
import { UiEventTranslationService } from './ui-event-translation.service.ts';

const schemas = EntitySchemas.fromFile('openapi.yaml');
const CREDIT_CONTROL = {
  viewId: 'account-view',
  viewItemId: 'view-item-003',
  controlId: 'accountCreditLimitTextBox',
};

let folder: string;
let dataSource: GenericDataSourceService;
let metadataService: MetadataService;
let links: EntityLinkService;
let metadata: EntityMetadata;

beforeEach(async () => {
  folder = await mkdtemp(path.join(tmpdir(), 'entity-services-'));
  await cp(path.join(process.cwd(), 'examples'), folder, { recursive: true });
  const adapter = new LocalJsonAdapter({ examples: folder, data: path.join(folder, 'data') });
  dataSource = new GenericDataSourceService(adapter, schemas).withAccess('all');
  metadataService = new MetadataService(dataSource);
  links = new EntityLinkService(dataSource);
  const loaded = await metadataService.load();
  if (!loaded.isOk) throw new Error(loaded.error.message);
  metadata = loaded.data;
});

afterEach(async () => {
  await rm(folder, { recursive: true, force: true });
});

describe('EntityLinkService.load', () => {
  type Link = Partial<EntityData<IBusinessModelObject>['items'][number]['link']>;

  /** The example object, with changes to its only link. */
  function createObject(link: Link = {}): EntityData<IBusinessModelObject> {
    const [object] = metadata.objects;
    const [item] = object?.items ?? [];
    if (object === undefined || item === undefined) throw new Error('The example has no link');
    return { ...object, items: [{ ...item, link: { ...item.link, ...link } }] };
  }

  async function loadIds(object: EntityData<IBusinessModelObject>, id: string): Promise<string[]> {
    const loaded = await links.load(object, id, 'all');
    if (!loaded.isOk) throw new Error(loaded.error.message);
    expect(loaded.data.main.id).toBe(id);
    return (loaded.data.items['account-addresses'] ?? []).map((row) => row.id);
  }

  it('follows a many-to-many link', async () => {
    expect(await loadIds(createObject(), 'acc_67890')).toEqual(['adr_12345', 'adr_12346']);
  });

  it('follows a one-to-many link', async () => {
    const direct = createObject({
      target: 'account_address',
      targetField: 'accountId',
      intermediateEntity: undefined,
      intermediateSourceField: undefined,
      intermediateTargetField: undefined,
    });
    expect(await loadIds(direct, 'acc_67890')).toEqual(['account-address-1', 'account-address-2']);
  });

  it('applies the filter of the link to all conditions', async () => {
    const filter = 'country==FR,city==Nowhere';
    await dataSource.create('address', {
      id: 'other',
      name: 'Not linked',
      street: 'A',
      city: 'Lyon',
      country: 'FR',
    });
    expect(await loadIds(createObject({ filter }), 'acc_67890')).toEqual(['adr_12346']);
  });

  it('returns no rows without links', async () => {
    expect(await loadIds(createObject(), 'acc_67891')).toEqual([]);
  });

  it('handles ids with characters that have a meaning in filters', async () => {
    const id = 'a");id=="x\\';
    const account = await dataSource.get('account', 'acc_67890');
    if (!account.isOk) throw new Error(account.error.message);
    await dataSource.create('account', { ...account.data, id });
    await dataSource.create('account_address', {
      id: 'join',
      name: 'Join',
      accountId: id,
      addressId: 'adr_12346',
    });
    expect(await loadIds(createObject(), id)).toEqual(['adr_12346']);
  });

  it('loads only the first linked rows, but counts all', async () => {
    const direct = createObject({
      target: 'account_address',
      targetField: 'accountId',
      intermediateEntity: undefined,
      intermediateSourceField: undefined,
      intermediateTargetField: undefined,
    });
    for (let index = 0; index < LINKED_LIMIT; index += 1) {
      const row = { id: `join-${index}`, name: 'Join', accountId: 'acc_67890', addressId: 'x' };
      await dataSource.create('account_address', row);
    }
    const loaded = await links.load(direct, 'acc_67890', 'all');
    if (!loaded.isOk) throw new Error(loaded.error.message);
    expect(loaded.data.items['account-addresses']).toHaveLength(LINKED_LIMIT);
    expect(loaded.data.totals).toEqual({ 'account-addresses': LINKED_LIMIT + 2 });
  });

  it('follows only the requested links', async () => {
    const loaded = await links.load(createObject(), 'acc_67890', 'all', new Set());
    expect(loaded).toMatchObject({ isOk: true, data: { items: {} } });
    expect(loaded.isOk && Object.keys(loaded.data.items)).toEqual([]);
  });

  it('reports a missing main entity', async () => {
    expect(await links.load(createObject(), 'unknown', 'all')).toMatchObject({
      isOk: false,
      error: { code: 'not_found' },
    });
  });
});

describe('EntityLinkService.resolveField', () => {
  it('finds the field of the main and of a linked entity', () => {
    const field = 'creditLimit';
    expect(links.resolveField(metadata, CREDIT_CONTROL)).toEqual({ entityType: 'account', field });
    const viewItems = metadata.viewItems.map((item) => ({
      ...item,
      objectItem: 'account-addresses',
    }));
    const linked = Object.assign(Object.create(metadata) as EntityMetadata, { viewItems });
    expect(links.resolveField(linked, CREDIT_CONTROL)).toEqual({ entityType: 'address', field });
  });

  it.each([
    ['view', { viewId: 'order-view' }],
    ['view item', { viewItemId: 'view-item-001' }],
    ['control', { controlId: 'customerNameTextBox' }],
  ])('finds nothing for a control of another %s', (_case, change) => {
    expect(links.resolveField(metadata, { ...CREDIT_CONTROL, ...change })).toBeUndefined();
  });
});

describe('UiEventTranslationService', () => {
  const account: EntityRow = {
    id: '1',
    name: 'Acme',
    entityType: 'account',
    status: 'pending',
    creditLimit: 5,
  };

  it('runs the rules of the UI event and field', async () => {
    const service = new UiEventTranslationService(metadataService, links);
    expect(await service.handle(CREDIT_CONTROL, 'blur', account)).toMatchObject({
      isOk: true,
      data: [{ field: 'creditLimit' }],
    });
    const none = { isOk: true, data: [] };
    expect(await service.handle(CREDIT_CONTROL, 'focus', account)).toEqual(none);
    const nameControl = { ...CREDIT_CONTROL, controlId: 'accountNameTextBox' };
    expect(await service.handle(nameControl, 'blur', account)).toEqual(none);
  });

  it('reports an unknown control and another entity', async () => {
    const service = new UiEventTranslationService(metadataService, links);
    const unknown = { ...CREDIT_CONTROL, controlId: 'unknown' };
    expect(await service.handle(unknown, 'blur', account)).toMatchObject({
      error: { code: 'not_found' },
    });
    const address = { ...account, entityType: 'address' };
    expect(await service.handle(CREDIT_CONTROL, 'blur', address)).toMatchObject({
      error: { code: 'invalid_data' },
    });
  });
});

describe('rules while saving', () => {
  it('lets only one of two saves succeed that break a rule together', async () => {
    const logic = new EntityBusinessLogicService(metadata.events);
    const checkFields =
      (fields: string[]): EntityCheck =>
      (row) => {
        const broken = logic.event(row, 'validate', fields);
        return broken.length === 0 ? { isOk: true, data: undefined } : failWithProblems(broken);
      };
    await dataSource.update('account', 'acc_67890', { creditLimit: 0 });

    const results = await Promise.all([
      dataSource.update('account', 'acc_67890', { status: 'suspended' }, checkFields(['status'])),
      dataSource.update('account', 'acc_67890', { creditLimit: 9 }, checkFields(['creditLimit'])),
    ]);
    expect(results.filter((result) => result.isOk)).toHaveLength(1);
    const stored = await dataSource.get('account', 'acc_67890');
    expect(stored.isOk && logic.event(stored.data, 'validate')).toEqual([]);
  });
});
