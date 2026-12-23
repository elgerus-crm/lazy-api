import { readFileSync } from 'node:fs';

import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import { load } from 'js-yaml';

import type { IUiView } from '@api/model/entity/ui-view.entity.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import { ADMINISTRATOR_ID, startTestServer } from './testing/test-server.ts';
import type { ITestResponse, ITestServer } from './testing/test-server.ts';

interface ISchema {
  'x-area'?: string;
  required?: string[];
  properties?: Record<string, { default?: string }>;
}

const VIEW = '/api/v1/view/account-view';
const CONTACT = '/api/v1/view/contact-main-view';
const SYSTEM = '/api/v1/system/view';

/** One user for each organization. `limited` is in `parent`, but has few views. */
const USERS = {
  parent: 'github_11',
  child: 'github_12',
  grandchild: 'github_13',
  unrelated: 'github_14',
  limited: 'github_15',
  lost: 'github_16',
  fresh: 'github_17',
};
type UserName = keyof typeof USERS;

let server: ITestServer;

const as = (user: UserName, method: string, path: string, body?: unknown): Promise<ITestResponse> =>
  server.request(USERS[user], method, path, body);
const asAdministrator = (method: string, path: string, body?: unknown): Promise<ITestResponse> =>
  server.request(ADMINISTRATOR_ID, method, path, body);

function toBody(values: Record<string, string>, id?: string): object {
  const uiAttributes = Object.entries(values).map(([name, value]) => ({ id: name, value }));
  return { id, uiEntityItems: [{ uiAttributes }] };
}

function getRows({ body }: ITestResponse, name = 'account'): { id: string; name: string }[] {
  return (body as EntityData<IUiView>).entityObject[name]?.uiEntityItems ?? [];
}

async function create(entityType: string, row: object): Promise<void> {
  const created = await server.dataSource.create(entityType, row);
  if (!created.isOk) throw new Error(created.error.message);
}

const EMAIL = { email: 'a@example.com' };

beforeAll(async () => {
  server = await startTestServer();
  const organizations = [
    { id: 'parent', parentOrganizationId: undefined },
    { id: 'child', parentOrganizationId: 'parent' },
    { id: 'grandchild', parentOrganizationId: 'child' },
    { id: 'unrelated', parentOrganizationId: undefined },
  ] as const;
  for (const organization of organizations) {
    const { id } = organization;
    await create('organization', { ...organization, name: id });
    await create('user', { id: USERS[id], name: id, login: id, organizationId: id });
    const ownerOrganizationId = id;
    const createdAt = '2026-01-01T00:00:00Z';
    await create('account', {
      id: `acc-${id}`,
      name: id,
      ...EMAIL,
      createdAt,
      ownerOrganizationId,
    });
    await create('contact', {
      id: `con-${id}`,
      name: id,
      ...EMAIL,
      // Every contact belongs to the same account, to test the links between organizations.
      accountId: 'acc-parent',
      ownerOrganizationId,
    });
  }
  await create('responsibility', { id: 'few', name: 'Few' });
  for (const viewId of ['account-list-view', 'siebel/contact-list-view']) {
    await create('responsibility_view', {
      id: viewId.replace('/', '-'),
      viewId,
      responsibilityId: 'few',
    });
  }
  const limited = { organizationId: 'parent', responsibilityId: 'few' };
  await create('user', { id: USERS.limited, name: 'limited', login: 'limited', ...limited });
});

afterAll(async () => {
  await server.stop();
});

describe('every business table', () => {
  it.each(['openapi.yaml', 'models/siebel/openapi.yaml'])('of %s has an owner', (file) => {
    const spec = load(readFileSync(file, 'utf8')) as { components: { schemas: object } };
    const schemas = Object.entries(spec.components.schemas as Record<string, ISchema>);
    const tables = schemas.filter(([, schema]) => schema['x-area'] !== undefined);
    expect(tables.length).toBeGreaterThan(30);
    const wrong = tables.filter(
      ([, { properties, required }]) =>
        properties?.ownerOrganizationId?.default !== 'default-organization' ||
        !required?.includes('ownerOrganizationId'),
    );
    expect(wrong.map(([name]) => name)).toEqual([]);
  });
});

describe('records of organizations', () => {
  it.each<[UserName, string[]]>([
    ['parent', ['parent', 'child', 'grandchild']],
    ['child', ['child', 'grandchild']],
    ['grandchild', ['grandchild']],
    ['unrelated', ['unrelated']],
  ])('shows a user of %s those of the own branch', async (user, visible) => {
    const list = await as(user, 'GET', `${VIEW}/records`);
    expect(getRows(list).map(({ name }) => name)).toEqual(visible);
    expect((list.body as EntityData<IUiView>).entityObject.account?.total).toBe(visible.length);
    for (const { id } of [{ id: 'parent' }, { id: 'child' }, { id: 'unrelated' }]) {
      const expected = visible.includes(id) ? 200 : 404;
      expect((await as(user, 'GET', `${VIEW}/acc-${id}`)).status).toBe(expected);
    }
  });

  it('hides a foreign record in each endpoint, as if it did not exist', async () => {
    const path = `${VIEW}/acc-parent`;
    const event = {
      viewItemId: 'view-item-003',
      controlId: 'accountCreditLimitTextBox',
      event: 'blur',
      attributes: [],
    };
    for (const user of ['child', 'unrelated'] as const) {
      const answers = [
        await as(user, 'GET', path),
        await as(user, 'PUT', path, toBody({ name: 'Taken' }, 'acc-parent')),
        await as(user, 'POST', `${path}/events`, event),
        await as(user, 'DELETE', path),
        await as(user, 'GET', `${path}/neighbours`),
        await as(user, 'GET', `${path}/linked/account-contact-list`),
        await as(user, 'GET', `${path}/linked/account-address-list/candidates`),
        await as(user, 'POST', `${path}/linked/account-address-list`, { id: 'adr_12345' }),
        await as(user, 'DELETE', `${path}/linked/account-address-list/adr_12345`),
        await as(user, 'GET', `${CONTACT}?parentField=accountId&parentId=acc-parent`),
      ];
      expect(answers.map(({ status }) => status)).toEqual(Array(10).fill(404));
      const search = await as(user, 'GET', `${VIEW}/records?query=id==acc-parent`);
      expect(getRows(search)).toEqual([]);
    }
    expect(await server.dataSource.get('account', 'acc-parent')).toMatchObject({
      data: { name: 'parent' },
    });
    expect((await as('parent', 'POST', `${path}/events`, event)).status).toBe(200);
  });

  it('shows only visible linked records and choices', async () => {
    const contacts = getRows(await as('parent', 'GET', `${VIEW}/acc-parent`), 'account-contacts');
    expect(contacts.map(({ name }) => name)).toEqual(['parent', 'child', 'grandchild']);

    const contact = await as('child', 'GET', '/api/v1/view/contact-main-view/con-child');
    const [row] = (contact.body as EntityData<IUiView>).entityObject.contact?.uiEntityItems ?? [];
    const choices = row?.uiAttributes.find(({ id }) => id === 'accountId')?.choices;
    expect(choices?.map(({ id, label }) => [id, label])).toEqual([
      ['acc-child', 'child'],
      ['acc-grandchild', 'grandchild'],
      ['acc-parent', 'Not available'],
    ]);
  });

  it('shows only visible records as neighbours and in the search for choices', async () => {
    const path = `${VIEW}/acc-child/neighbours?sort=-name`;
    // In reverse order: parent, grandchild, child.
    expect((await as('parent', 'GET', path)).body).toEqual({ previousId: 'acc-grandchild' });
    const middle = `${VIEW}/acc-grandchild/neighbours?sort=-name`;
    expect((await as('child', 'GET', middle)).body).toEqual({ nextId: 'acc-child' });

    const search = '/api/v1/view/contact-main-view/choices/accountId?query=CHILD';
    expect((await as('grandchild', 'GET', search)).body).toEqual({
      choices: [{ id: 'acc-grandchild', label: 'grandchild' }],
      hasMore: false,
    });
  });

  it('links only visible records', async () => {
    const address = { name: 'x', street: 'x', city: 'x', country: 'ES', postalCode: '1' };
    for (const id of ['parent', 'child', 'unrelated']) {
      await create('address', { ...address, id: `adr-${id}`, name: id, ownerOrganizationId: id });
    }
    const list = `${VIEW}/acc-child/linked/account-address-list`;
    expect((await as('child', 'GET', `${list}/candidates`)).body).toEqual({
      choices: [{ id: 'adr-child', label: 'child' }],
      hasMore: false,
    });
    expect((await as('child', 'POST', list, { id: 'adr-parent' })).status).toBe(404);
    expect((await as('child', 'POST', list, { id: 'adr-child' })).status).toBe(204);
    expect((await as('grandchild', 'DELETE', `${list}/adr-child`)).status).toBe(404);
  });

  it('refuses a reference to a foreign record', async () => {
    const body = toBody({ name: 'A', ...EMAIL, accountId: 'acc-unrelated' });
    expect(await as('child', 'POST', '/api/v1/view/contact-main-view', body)).toMatchObject({
      status: 400,
      body: { errors: [{ field: 'accountId', message: 'there is no account acc-unrelated' }] },
    });
  });

  it('gives a new record to the organization of the user', async () => {
    const created = await as('child', 'POST', VIEW, toBody({ name: 'New', ...EMAIL }));
    const [{ id } = { id: '' }] = getRows(created);
    expect(await server.dataSource.get('account', id)).toMatchObject({
      data: { ownerOrganizationId: 'child' },
    });
    expect((await as('parent', 'GET', `${VIEW}/${id}`)).status).toBe(200);
    expect((await as('grandchild', 'GET', `${VIEW}/${id}`)).status).toBe(404);
  });

  it('limits the records of other data models too', async () => {
    const path = '/api/v1/model/siebel/view/contact-list-view/records';
    const all = await asAdministrator('GET', path);
    expect(getRows(all, 'siebel_contact').length).toBeGreaterThan(0);
    expect(getRows(await as('parent', 'GET', path), 'siebel_contact')).toEqual([]);
  });

  it('limits administrators in the same way, apart from system tables', async () => {
    expect((await asAdministrator('GET', `${VIEW}/acc-parent`)).status).toBe(404);
    expect(
      (await asAdministrator('GET', `${SYSTEM}/system-user-view/${USERS.parent}`)).status,
    ).toBe(200);
  });
});

describe('views of a responsibility', () => {
  it('are the only ones in the menu', async () => {
    const { body } = await as('limited', 'GET', '/api/v1/menu');
    const items = body as { id: string; model?: { id: string }; recordViewId?: string }[];
    expect(items.map(({ id, model }) => [model?.id, id])).toEqual([
      [undefined, 'account-list-view'],
      ['siebel', 'contact-list-view'],
    ]);
    // It cannot open the view with the records.
    expect(items[0]?.recordViewId).toBeUndefined();
  });

  it('hides another view in each endpoint, as if it did not exist', async () => {
    const id = 'acc-parent';
    const body = toBody({ name: 'A', ...EMAIL }, id);
    const answers = [
      await as('limited', 'GET', VIEW),
      await as('limited', 'POST', VIEW, body),
      await as('limited', 'GET', `${VIEW}/records`),
      await as('limited', 'GET', `${VIEW}/${id}`),
      await as('limited', 'PUT', `${VIEW}/${id}`, body),
      await as('limited', 'POST', `${VIEW}/${id}/events`, {}),
      await as('limited', 'DELETE', `${VIEW}/${id}`),
      await as('limited', 'GET', `${VIEW}/${id}/neighbours`),
      await as('limited', 'GET', `${VIEW}/${id}/linked/account-contact-list`),
      await as('limited', 'GET', `${VIEW}/${id}/linked/account-address-list/candidates`),
      await as('limited', 'POST', `${VIEW}/${id}/linked/account-address-list`, {}),
      await as('limited', 'DELETE', `${VIEW}/${id}/linked/account-address-list/x`),
      await as('limited', 'GET', '/api/v1/view/contact-main-view/choices/accountId'),
      // The same id as an allowed view, but in the other data model.
      await as('limited', 'GET', '/api/v1/view/contact-list-view/records'),
      await as('limited', 'GET', '/api/v1/model/siebel/view/account-list-view/records'),
    ];
    expect(answers.map(({ status }) => status)).toEqual(Array(15).fill(404));
    const allowed = await as('limited', 'GET', '/api/v1/view/account-list-view/records');
    expect(getRows(allowed).map(({ name }) => name)).toContain('parent');
  });

  it('offers no link and no new record that would need another view', async () => {
    const list = await as('limited', 'GET', '/api/v1/view/account-list-view/records');
    const view = list.body as EntityData<IUiView>;
    expect(view.viewItems['account-list']?.openView).toBeUndefined();
    expect(view.canCreate).toBe(false);
  });

  it('are closed for a user whose responsibility does not exist', async () => {
    await create('user', { id: USERS.lost, name: 'x', login: 'x', responsibilityId: 'x' });
    expect(await as('lost', 'GET', '/api/v1/menu')).toEqual({ status: 200, body: [] });
  });
});

describe('administration of access', () => {
  const ACCESS_VIEW = `${SYSTEM}/system-responsibility-view-view`;
  const ORGANIZATIONS = `${SYSTEM}/system-organization-view`;

  it('works with the next request', async () => {
    await create('responsibility', { id: 'new', name: 'New' });
    await create('user', { id: USERS.fresh, name: 'n', login: 'n', responsibilityId: 'new' });
    const list = '/api/v1/view/contact-list-view/records';
    expect((await as('fresh', 'GET', list)).status).toBe(404);
    const body = toBody({ responsibilityId: 'new', viewId: 'contact-list-view' });
    expect((await asAdministrator('POST', ACCESS_VIEW, body)).status).toBe(201);
    expect((await as('fresh', 'GET', list)).status).toBe(200);
  });

  it('offers the views of all data models, but no system views', async () => {
    const { body } = await asAdministrator('GET', `${ACCESS_VIEW}/choices/viewId?limit=200`);
    const { choices, hasMore } = body as { choices: { id: string }[]; hasMore: boolean };
    expect(hasMore).toBe(false);
    const ids = choices.map(({ id }) => id);
    expect(ids).toEqual(expect.arrayContaining(['account-view', 'siebel/contact-list-view']));
    expect(ids.filter((id) => id.startsWith('system'))).toEqual([]);
  });

  it('refuses an unknown view', async () => {
    const body = toBody({ responsibilityId: 'few', viewId: 'system-user-view' });
    expect(await asAdministrator('POST', ACCESS_VIEW, body)).toMatchObject({
      status: 400,
      body: { errors: [{ field: 'viewId', message: 'there is no view system-user-view' }] },
    });
  });

  it('refuses an organization below itself', async () => {
    for (const parentOrganizationId of ['parent', 'grandchild']) {
      const body = toBody({ parentOrganizationId }, 'parent');
      expect(await asAdministrator('PUT', `${ORGANIZATIONS}/parent`, body)).toMatchObject({
        status: 400,
        body: { errors: [{ field: 'parentOrganizationId' }] },
      });
    }
  });
});
