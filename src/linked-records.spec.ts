import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';

import type { IUiViewEntity } from '@api/model/entity/ui-view-entity.entity.ts';
import type { IUiView } from '@api/model/entity/ui-view.entity.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import { startTestServer, USER_ID } from './testing/test-server.ts';
import type { ITestResponse, ITestServer } from './testing/test-server.ts';

const ACCOUNT = '/api/v1/view/account-view/acc_67890';
const CONTACTS = `${ACCOUNT}/linked/account-contact-list`;
const ADDRESSES = `${ACCOUNT}/linked/account-address-list`;

let server: ITestServer;

const send = (method: string, path: string, body?: unknown): Promise<ITestResponse> =>
  server.request(USER_ID, method, path, body);

async function getLinked(path: string): Promise<{ ids: string[]; total: number | undefined }> {
  const { status, body } = await send('GET', path);
  expect(status).toBe(200);
  const { uiEntityItems, total } = body as EntityData<IUiViewEntity>;
  return { ids: uiEntityItems.map(({ id }) => id), total };
}

beforeEach(async () => {
  server = await startTestServer();
});

afterEach(async () => {
  await server.stop();
});

describe('a list of linked records', () => {
  it('has pages', async () => {
    await server.editTable('contact', (rows) => {
      for (let index = 0; index < 120; index += 1) {
        rows.push({ ...rows[0], id: `many-${index}`, name: `Many ${index}` });
      }
    });
    const first = await getLinked(CONTACTS);
    const second = await getLinked(`${CONTACTS}?offset=50`);
    const third = await getLinked(`${CONTACTS}?offset=100&limit=50`);
    expect(first.ids).toHaveLength(50);
    expect([first.total, second.total]).toEqual([third.total, third.total]);
    const all = [...first.ids, ...second.ids, ...third.ids];
    expect(new Set(all).size).toBe(first.total);
    // The view itself has the same first page.
    const view = (await send('GET', ACCOUNT)).body as EntityData<IUiView>;
    const { uiEntityItems } = view.entityObject['account-contacts'] ?? { uiEntityItems: [] };
    expect(uiEntityItems.map(({ id }) => id)).toEqual(first.ids);
  });

  it.each([
    [404, `${ACCOUNT}/linked/unknown`],
    // The form of the record is no linked list.
    [404, `${ACCOUNT}/linked/view-item-003`],
    [404, '/api/v1/view/account-view/unknown/linked/account-contact-list'],
    [400, `${CONTACTS}?limit=201`],
    [400, `${CONTACTS}?offset=-1`],
  ])('answers with %i for %s', async (status, path) => {
    expect((await send('GET', path)).status).toBe(status);
  });
});

describe('a new linked record', () => {
  it('is offered where its form has the field for the parent', async () => {
    const { viewItems } = (await send('GET', ACCOUNT)).body as EntityData<IUiView>;
    expect(viewItems['account-contact-list']).toMatchObject({ parentField: 'accountId' });
    expect(viewItems['account-contact-list']?.canLink).toBeUndefined();
    expect(viewItems['account-address-list']).toMatchObject({ canLink: true });
    expect(viewItems['account-address-list']?.parentField).toBeUndefined();
  });

  it('starts with its parent', async () => {
    const path = '/api/v1/view/contact-main-view?parentField=accountId&parentId=acc_67892';
    const { status, body } = await send('GET', path);
    expect(status).toBe(200);
    const [row] = (body as EntityData<IUiView>).entityObject.contact?.uiEntityItems ?? [];
    const field = row?.uiAttributes.find(({ id }) => id === 'accountId');
    expect(field?.value).toBe('acc_67892');
    expect(field?.choices?.map(({ id }) => id)).toContain('acc_67892');
  });

  it.each([
    [400, 'parentField=name&parentId=acc_67890'],
    [400, 'parentField=ownerOrganizationId&parentId=default-organization'],
    [404, 'parentField=accountId&parentId=unknown'],
  ])('answers with %i for %s', async (status, parameters) => {
    expect((await send('GET', `/api/v1/view/contact-main-view?${parameters}`)).status).toBe(status);
  });
});

describe('a link between existing records', () => {
  it('can be added once and removed, and both records stay', async () => {
    const before = await getLinked(ADDRESSES);
    const { body } = await send('GET', `${ADDRESSES}/candidates`);
    const { choices } = body as { choices: { id: string; label: string }[] };
    const [candidate = { id: '', label: '' }] = choices;
    expect(before.ids).not.toContain(candidate.id);
    const search = `${ADDRESSES}/candidates?query=${encodeURIComponent(candidate.label)}&limit=1`;
    expect((await send('GET', search)).body).toMatchObject({ choices: [candidate] });

    expect((await send('POST', ADDRESSES, { id: candidate.id })).status).toBe(204);
    expect((await getLinked(ADDRESSES)).ids).toEqual(
      expect.arrayContaining([...before.ids, candidate.id]),
    );
    expect((await send('POST', ADDRESSES, { id: candidate.id })).status).toBe(409);
    const others = (await send('GET', `${ADDRESSES}/candidates`)).body;
    expect(JSON.stringify(others)).not.toContain(candidate.id);

    expect((await send('DELETE', `${ADDRESSES}/${candidate.id}`)).status).toBe(204);
    expect(await getLinked(ADDRESSES)).toEqual(before);
    expect((await send('DELETE', `${ADDRESSES}/${candidate.id}`)).status).toBe(404);
    expect((await server.dataSource.get('address', candidate.id)).isOk).toBe(true);
    // It can be linked again.
    expect((await send('POST', ADDRESSES, { id: candidate.id })).status).toBe(204);
  });

  it('is refused for unknown records, wrong bodies and other kinds of links', async () => {
    expect((await send('POST', ADDRESSES, { id: 'unknown' })).status).toBe(404);
    expect((await send('POST', ADDRESSES, {})).status).toBe(400);
    expect((await send('POST', CONTACTS, { id: 'con_67890' })).status).toBe(404);
    expect((await send('DELETE', `${CONTACTS}/con_67890`)).status).toBe(404);
    expect((await send('GET', `${CONTACTS}/candidates`)).status).toBe(404);
  });
});
