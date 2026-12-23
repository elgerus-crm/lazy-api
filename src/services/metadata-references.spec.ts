import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';

import { EntitySchemas } from './data/entity-schemas.ts';
import { GenericDataSourceService } from './data/generic-data-source.service.ts';
import { LocalJsonAdapter } from './data/local-json.adapter.ts';
import { assertMetadata } from './metadata-references.ts';
import { MetadataService } from './metadata.service.ts';

const schemas = EntitySchemas.fromFile('openapi.yaml');

let folder: string;
let service: MetadataService;

/** Replaces every occurrence of a text in one table. */
async function replace(table: string, from: string, to: string): Promise<void> {
  const file = path.join(folder, `${table}.json`);
  const text = await readFile(file, 'utf8');
  expect(text).toContain(from);
  await writeFile(file, text.replaceAll(from, to));
}

beforeEach(async () => {
  folder = await mkdtemp(path.join(tmpdir(), 'references-'));
  await cp(path.join(process.cwd(), 'examples'), folder, { recursive: true });
  const adapter = new LocalJsonAdapter({ examples: folder, data: path.join(folder, 'data') });
  service = new MetadataService(new GenericDataSourceService(adapter, schemas));
});

afterEach(async () => {
  await rm(folder, { recursive: true, force: true });
});

describe('assertMetadata', () => {
  it('accepts the example tables', async () => {
    await expect(assertMetadata(service, schemas)).resolves.toBeUndefined();
  });

  it.each([
    ['business_model_object', '"main": "account"', '"main": "x"', 'unknown entity x'],
    ['business_model_object', '"source": "account"', '"source": "view"', 'source must be account'],
    ['business_model_object', '"target": "address"', '"target": "view"', 'target must be address'],
    [
      'business_model_object',
      '"targetField": "id"',
      '"targetField": "x"',
      'address has no field x',
    ],
    ['business_model_object', '"accountId"', '"x"', 'account_address has no field x'],
    ['business_model_object', '"account_address"', '"x"', 'unknown entity x'],
    ['view', '"account-object"', '"x"', 'view account-view: unknown business object x'],
    ['view_item', '"account-view"', '"x"', 'view item view-item-003: unknown view x'],
    ['view_item', '"slotNumber"', '"objectItem": "x", "slotNumber"', 'unknown linked item x'],
    ['view_item', '"contact-main-view"', '"x"', 'view x does not show contact'],
    [
      'view_item',
      '"contact-main-view"',
      '"account-view"',
      'view account-view does not show contact',
    ],
    ['view_item', '"objectItem": "account-contacts",', '', 'does not show account'],
    [
      'view_item',
      '"itemType": "list"',
      '"itemType": "form"',
      'view item account-list: openView needs a list',
    ],
    ['view_item_control', '"view-item-003"', '"x"', 'unknown view item x'],
    ['view_item_control', '"creditLimit"', '"x"', 'account has no field x'],
    [
      'view_item_control',
      '"attributeName": "accountId"',
      '"attributeName": "phone"',
      'phone has no choices for a select field',
    ],
    ['entity_event', '"account"', '"x"', 'unknown entity x'],
    ['entity_event', '"creditLimit"', '"x"', 'account has no field x'],
    ['entity_event', '"creditNeedsActiveAccount"', '"x"', 'unknown rule x'],
  ])('rejects %s with %s changed to %s', async (table, from, to, message) => {
    await replace(table, from, to);
    await expect(assertMetadata(service, schemas)).rejects.toThrow(message);
  });

  it('lists all problems at once', async () => {
    await replace('entity_event', '"creditNeedsActiveAccount"', '"x"');
    await expect(assertMetadata(service, schemas)).rejects.toThrow(
      /event account-credit-limit: .*\n- event account-status: /,
    );
  });

  it('reports a table that cannot be read', async () => {
    await writeFile(path.join(folder, 'view.json'), '{');
    await expect(assertMetadata(service, schemas)).rejects.toThrow('view.json');
  });
});
