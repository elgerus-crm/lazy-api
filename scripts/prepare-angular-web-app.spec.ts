import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, describe, expect, test } from '@jest/globals';

import { prepareAngularWebApp } from './prepare-angular-web-app.ts';

const OPEN_API = `openapi: 3.0.3
components:
  schemas:
    Address:
      type: object
    View:
      type: object
      properties:
        viewUiTemplate:
          type: object
`;

const BUSINESS_OBJECT = [
  {
    id: 'account-object',
    name: 'Account',
    main: 'account',
    items: [],
  },
];

const testDirectories: string[] = [];

async function createTestRoot(): Promise<string> {
  const root = await mkdtemp(path.join(tmpdir(), 'lazy-api-web-preparation-'));
  testDirectories.push(root);
  await mkdir(path.join(root, 'examples'));
  await writeFile(path.join(root, 'openapi.yaml'), OPEN_API);
  await writeFile(
    path.join(root, 'examples/business_model_object.json'),
    JSON.stringify(BUSINESS_OBJECT),
  );
  for (const fileName of [
    'view.json',
    'view_item.json',
    'view_item_control.json',
    'view_template_slot.json',
  ]) {
    await writeFile(path.join(root, 'examples', fileName), '[]');
  }
  return root;
}

afterEach(async (): Promise<void> => {
  await Promise.all(
    testDirectories.splice(0).map((directory) => rm(directory, { recursive: true, force: true })),
  );
});

describe('prepareAngularWebApp', (): void => {
  test('adds a Contact schema, link and example rows', async (): Promise<void> => {
    const root = await createTestRoot();

    await prepareAngularWebApp(root);

    const openApi = await readFile(path.join(root, 'openapi.yaml'), 'utf8');
    const objects = JSON.parse(
      await readFile(path.join(root, 'examples/business_model_object.json'), 'utf8'),
    ) as unknown[];
    const contacts = JSON.parse(
      await readFile(path.join(root, 'examples/contact.json'), 'utf8'),
    ) as unknown[];
    const views = JSON.parse(
      await readFile(path.join(root, 'examples/view.json'), 'utf8'),
    ) as unknown[];
    const items = JSON.parse(
      await readFile(path.join(root, 'examples/view_item.json'), 'utf8'),
    ) as unknown[];
    const controls = JSON.parse(
      await readFile(path.join(root, 'examples/view_item_control.json'), 'utf8'),
    ) as unknown[];
    const slots = JSON.parse(
      await readFile(path.join(root, 'examples/view_template_slot.json'), 'utf8'),
    ) as unknown[];

    expect(openApi).toContain('    Contact:\n');
    expect(openApi).toContain("example: 'contact'");
    expect(openApi).toContain('        viewType:\n');
    expect(objects).toMatchObject([
      { id: 'account-object', items: [{ id: 'account-contacts', item: 'contact' }] },
      { id: 'contact-object', main: 'contact', items: [] },
    ]);
    expect(contacts).toHaveLength(3);
    expect(views).toMatchObject([
      { id: 'contact-list-view', viewType: 'list' },
      { id: 'contact-main-view', viewType: 'main' },
    ]);
    expect(items).toHaveLength(3);
    expect(controls).toHaveLength(18);
    expect(slots).toHaveLength(3);
  });

  test('is idempotent', async (): Promise<void> => {
    const root = await createTestRoot();

    await prepareAngularWebApp(root);
    await prepareAngularWebApp(root);

    const objects = JSON.parse(
      await readFile(path.join(root, 'examples/business_model_object.json'), 'utf8'),
    ) as { items: unknown[] }[];
    expect(objects[0]?.items).toHaveLength(1);
    expect(objects).toHaveLength(2);

    const views = JSON.parse(
      await readFile(path.join(root, 'examples/view.json'), 'utf8'),
    ) as unknown[];
    expect(views).toHaveLength(2);
  });
});
