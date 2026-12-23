import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';

import { container } from 'tsyringe';

import type { IUiView } from '@api/model/entity/ui-view.entity.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import { ModelRegistry } from '@api/service/model-registry.ts';
import { ADMINISTRATOR_ID, startTestServer, USER_ID } from './testing/test-server.ts';
import type { ITestResponse, ITestServer } from './testing/test-server.ts';

type View = EntityData<IUiView>;

const ACCOUNT = '/api/v1/view/account-view/acc_67890';
const SYSTEM = '/api/v1/system/view';

let server: ITestServer;

const asUser = (method: string, path: string, body?: unknown): Promise<ITestResponse> =>
  server.request(USER_ID, method, path, body);
const asAdministrator = (method: string, path: string): Promise<ITestResponse> =>
  server.request(ADMINISTRATOR_ID, method, path);

async function create(entityType: string, row: Record<string, unknown>): Promise<void> {
  expect(await server.dataSource.create(entityType, row)).toMatchObject({ isOk: true });
}

beforeEach(async () => {
  server = await startTestServer();
});

afterEach(async () => {
  await server.stop();
});

describe('DELETE a record', () => {
  it('hides it from every endpoint', async () => {
    expect((await asUser('GET', ACCOUNT)).body).toMatchObject({ canDelete: true });
    expect((await asUser('DELETE', ACCOUNT)).status).toBe(204);
    const body = { id: 'acc_67890', uiEntityItems: [] };
    const answers = [
      await asUser('GET', ACCOUNT),
      await asUser('PUT', ACCOUNT, body),
      await asUser('DELETE', ACCOUNT),
    ];
    expect(answers.map(({ status }) => status)).toEqual([404, 404, 404]);
    const list = await asUser('GET', '/api/v1/view/account-list-view/records?query=id==acc_67890');
    expect((list.body as View).entityObject.account).toMatchObject({ total: 0, uiEntityItems: [] });
  });

  it('keeps the records that refer to it, with its name', async () => {
    await asUser('DELETE', ACCOUNT);
    const { body } = await asUser('GET', '/api/v1/view/contact-main-view/con_67890');
    const [row] = (body as View).entityObject.contact?.uiEntityItems ?? [];
    const field = row?.uiAttributes.find(({ id }) => id === 'accountId');
    const labels = field?.choices?.filter(({ label }) => label.endsWith('(deleted)'));
    expect(field?.value).toBe('acc_67890');
    expect(labels).toMatchObject([{ id: 'acc_67890', label: 'Acme Corporation (deleted)' }]);
    // Nobody can choose it for another record.
    const empty = await asUser('GET', '/api/v1/view/contact-main-view');
    expect(JSON.stringify(empty.body)).not.toContain('acc_67890');
  });

  it('works in another data model', async () => {
    const path = '/api/v1/model/siebel/view/contact-list-view/records';
    const list = (await asUser('GET', path)).body as View;
    const id = list.entityObject.siebel_contact?.uiEntityItems[0]?.id ?? '';
    const record = `/api/v1/model/siebel/view/contact-main-view/${id}`;
    expect((await asUser('GET', record)).body).toMatchObject({ canDelete: true });
    expect((await asUser('DELETE', record)).status).toBe(204);
    expect((await asUser('GET', record)).status).toBe(404);
  });

  it('is not possible in a list, or through a view without a form', async () => {
    const list = await asUser('GET', '/api/v1/view/account-list-view/records');
    expect(list.body).toMatchObject({ canDelete: false });
    expect(await asUser('DELETE', '/api/v1/view/account-list-view/acc_67890')).toMatchObject({
      status: 409,
    });
  });
});

describe('DELETE a system record', () => {
  it.each([
    ['your own account', `system-user-view/${ADMINISTRATOR_ID}`, 'this is your own account'],
    ['a default role', 'system-role-view/user', 'the application needs it'],
    ['the default organization', 'system-organization-view/default-organization', 'needs it'],
  ])('refuses %s', async (_name, path, message) => {
    expect((await asAdministrator('GET', `${SYSTEM}/${path}`)).body).toMatchObject({
      canDelete: false,
    });
    expect(await asAdministrator('DELETE', `${SYSTEM}/${path}`)).toMatchObject({
      status: 409,
      body: { message: expect.stringContaining(message) },
    });
  });

  it.each([
    ['role', 'system-role-view', 'user', { id: 'github_9', login: 'x', role: 'x' }],
    ['position', 'system-position-view', 'user', { id: 'github_9', login: 'x', positionId: 'x' }],
    ['organization', 'system-organization-view', 'organization', { parentOrganizationId: 'x' }],
    [
      'organization',
      'system-organization-view',
      'account',
      { email: 'a@example.com', createdAt: '2026-01-01T00:00:00Z', ownerOrganizationId: 'x' },
    ],
    [
      'responsibility',
      'system-responsibility-view',
      'responsibility_view',
      { responsibilityId: 'x', viewId: 'account-view' },
    ],
  ])('refuses the %s of %s while a row of %s needs it', async (type, view, user, fields) => {
    await create(type, { id: 'x', name: 'X' });
    const row = { id: 'y', name: 'Y', ...fields };
    await create(user, row);
    const path = `${SYSTEM}/${view}/x`;
    expect((await asAdministrator('GET', path)).body).toMatchObject({ canDelete: false });
    expect(await asAdministrator('DELETE', path)).toMatchObject({
      status: 409,
      body: { message: `X cannot be deleted: it is still used in ${user}` },
    });
    await server.dataSource.delete(user, row.id);
    expect((await asAdministrator('DELETE', path)).status).toBe(204);
  });

  it('finds the records of an organization in other data models', async () => {
    const id = 'x';
    await create('organization', { id, name: 'X' });
    const siebel = container.resolve(ModelRegistry).find('siebel')?.dataSource.withAccess('all');
    const contact = { id: 'c', name: 'C', parRowId: 'p', firstName: 'C', lastName: 'C' };
    const created = await siebel?.create('siebel_contact', { ...contact, ownerOrganizationId: id });
    expect(created).toMatchObject({ isOk: true });
    expect(await asAdministrator('DELETE', `${SYSTEM}/system-organization-view/x`)).toMatchObject({
      status: 409,
      body: { message: 'X cannot be deleted: it is still used in siebel_contact' },
    });
  });

  it('ends the session of a deleted user', async () => {
    expect((await asUser('GET', ACCOUNT)).status).toBe(200);
    const path = `${SYSTEM}/system-user-view/${USER_ID}`;
    expect((await asAdministrator('DELETE', path)).status).toBe(204);
    expect((await asUser('GET', ACCOUNT)).status).toBe(401);
  });

  it('is for administrators only', async () => {
    expect((await asUser('DELETE', `${SYSTEM}/system-role-view/user`)).status).toBe(403);
  });
});
