import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';

import type { IUiView } from '@api/model/entity/ui-view.entity.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import { ADMINISTRATOR_ID, startTestServer, USER_ID } from './testing/test-server.ts';
import type { ITestResponse, ITestServer } from './testing/test-server.ts';

const COUNT = 260;
const CONTACT = '/api/v1/view/contact-main-view';
const CHOICES = `${CONTACT}/choices/accountId`;

let server: ITestServer;

const get = (path: string, user = USER_ID): Promise<ITestResponse> =>
  server.request(user, 'GET', path);

function getField(
  { body }: ITestResponse,
  name: string,
): {
  ids: string[];
  labels: string[];
  hasMoreChoices: boolean | undefined;
} {
  const [row] = Object.values((body as EntityData<IUiView>).entityObject)[0]?.uiEntityItems ?? [];
  const field = row?.uiAttributes.find(({ id }) => id === name);
  return {
    ids: field?.choices?.map(({ id }) => id) ?? [],
    labels: field?.choices?.map(({ label }) => label) ?? [],
    hasMoreChoices: field?.hasMoreChoices,
  };
}

beforeAll(async () => {
  server = await startTestServer();
  await server.editTable('account', (rows) => {
    const [first] = rows;
    const more = Array.from({ length: COUNT }, (_, index) => {
      const number = String(index).padStart(3, '0');
      return { ...first, id: `many-${number}`, name: `Many ${number}` };
    });
    // Not in the order of the names.
    rows.push(...more.toReversed());
  });
});

afterAll(async () => {
  await server.stop();
});

describe('choices of a table with many rows', () => {
  it('are the first ones by name, and the one that is used', async () => {
    const empty = getField(await get(CONTACT), 'accountId');
    expect(empty.ids).toHaveLength(50);
    expect(empty.hasMoreChoices).toBe(true);
    expect(empty.labels).toEqual(empty.labels.toSorted((a, b) => a.localeCompare(b, 'en')));

    const body = {
      id: 'con_67890',
      uiEntityItems: [{ uiAttributes: [{ id: 'accountId', value: 'many-259' }] }],
    };
    const saved = await server.request(USER_ID, 'PUT', `${CONTACT}/con_67890`, body);
    expect(getField(saved, 'accountId').ids).toContain('many-259');
    expect(getField(saved, 'accountId').ids).toHaveLength(51);
  });

  it('can be searched', async () => {
    expect((await get(`${CHOICES}?query=many%20259`)).body).toEqual({
      choices: [{ id: 'many-259', label: 'Many 259' }],
      hasMore: false,
    });
    expect((await get(`${CHOICES}?query=MANY&limit=2`)).body).toEqual({
      choices: [
        { id: 'many-000', label: 'Many 000' },
        { id: 'many-001', label: 'Many 001' },
      ],
      hasMore: true,
    });
    expect((await get(`${CHOICES}?query=%22%3Bid%3D%3Dx`)).body).toEqual({
      choices: [],
      hasMore: false,
    });
  });

  it('are refused for other fields and wrong limits', async () => {
    expect((await get(`${CONTACT}/choices/name`)).status).toBe(404);
    expect((await get(`${CONTACT}/choices/ownerOrganizationId`)).status).toBe(404);
    for (const limit of [0, 201, 1.5]) {
      expect((await get(`${CHOICES}?limit=${limit}`)).status).toBe(400);
    }
  });

  it('come from lists of values and views too', async () => {
    const priority = '/api/v1/view/support-case-main-view/choices/priority?query=HI';
    expect((await get(priority)).body).toMatchObject({ choices: [{ id: 'high' }], hasMore: false });
    const views = '/api/v1/system/view/system-responsibility-view-view/choices/viewId';
    const found = await get(`${views}?query=siebel%3A`, ADMINISTRATOR_ID);
    expect(found.body).toMatchObject({ hasMore: true });
    expect((await get(views)).status).toBe(403);
  });
});

describe('neighbours', () => {
  const find = async (id: string, query = ''): Promise<unknown> =>
    (await get(`/api/v1/view/account-list-view/${id}/neighbours${query}`)).body;

  it('are found beyond the first records', async () => {
    expect(await find('many-005')).toEqual({ previousId: 'many-006', nextId: 'many-004' });
    expect(await find('many-000')).toEqual({ previousId: 'many-001' });
  });

  it('follow the filter and the order of the list', async () => {
    const query = `?sort=name&query=${encodeURIComponent('name=contains="Many 1"')}`;
    expect(await find('many-150', query)).toEqual({ previousId: 'many-149', nextId: 'many-151' });
    expect(await find('many-100', query)).toEqual({ nextId: 'many-101' });
    // This one is not in the list.
    expect(await find('many-005', query)).toEqual({});
  });

  it('need a known record and an allowed order', async () => {
    const path = '/api/v1/view/account-list-view';
    expect((await get(`${path}/unknown/neighbours`)).status).toBe(404);
    expect((await get(`${path}/many-005/neighbours?sort=createdBy`)).status).toBe(400);
  });
});
