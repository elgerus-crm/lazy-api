import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { readFileSync } from 'node:fs';

import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { load } from 'js-yaml';

import { EntitySchemas } from '@api/services/data/entity-schemas.ts';
import { GenericDataSourceService } from '@api/services/data/generic-data-source.service.ts';
import { LocalJsonAdapter } from '@api/services/data/local-json.adapter.ts';
import { ensureSystemDefaults } from '@api/services/system-defaults.ts';
import { createApp } from '../app.ts';
import { SESSION_TIME_MS, SIGN_IN_TIME_MS } from './auth.service.ts';
import type { AuthService } from './auth.service.ts';
import { createTestAuth, FakeGithub, PROFILE, USER_ROW } from './testing/test-auth.ts';
import { addUser } from './users.ts';

const APP = 'http://localhost:4200';
const schemas = EntitySchemas.fromFile('openapi.yaml');

let folder: string;
let dataSource: GenericDataSourceService;
let github: FakeGithub;
let auth: AuthService;
let server: Server;
let time: number;

function request(urlPath: string, cookie = '', method = 'GET'): Promise<Response> {
  const { port } = server.address() as AddressInfo;
  return fetch(`http://localhost:${port}${urlPath}`, {
    method,
    headers: { cookie },
    redirect: 'manual',
  });
}

/** The cookies that a browser would send back. */
function getCookies(response: Response): string {
  return response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(';')[0])
    .join('; ');
}

async function start(returnTo = '/view/a/b?x=1'): Promise<{ state: string; cookie: string }> {
  const response = await request(`/api/v1/auth/login?returnTo=${encodeURIComponent(returnTo)}`);
  const location = new URL(response.headers.get('location') ?? '');
  return { state: location.searchParams.get('state') ?? '', cookie: getCookies(response) };
}

beforeEach(async () => {
  time = Date.now();
  folder = await mkdtemp(path.join(tmpdir(), 'auth-'));
  dataSource = new GenericDataSourceService(
    new LocalJsonAdapter({ examples: folder, data: folder }),
    schemas,
  );
  await dataSource.create('user', USER_ROW);
  github = new FakeGithub();
  auth = createTestAuth(dataSource, github, () => time);
  await new Promise<void>((resolve) => {
    server = createApp(auth).listen(0, () => resolve());
  });
});

afterEach(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await rm(folder, { recursive: true, force: true });
  jest.restoreAllMocks();
});

describe('sign-in', () => {
  it('goes to GitHub and back, and creates a session', async () => {
    const response = await request('/api/v1/auth/login?returnTo=/view/a/b?x=1');
    const location = new URL(response.headers.get('location') ?? '');
    expect(location.origin + location.pathname).toBe('https://github.com/login/oauth/authorize');
    expect(Object.fromEntries(location.searchParams)).toEqual({
      client_id: 'client-id',
      redirect_uri: `${APP}/api/v1/auth/callback`,
      state: expect.stringMatching(/^.{43}$/),
      code_challenge: expect.stringMatching(/^.{43}$/),
      code_challenge_method: 'S256',
    });
    expect(response.headers.get('set-cookie')).toMatch(/HttpOnly; SameSite=Lax/);

    const state = location.searchParams.get('state');
    const back = await request(
      `/api/v1/auth/callback?code=good-code&state=${state}`,
      getCookies(response),
    );
    expect(back.status).toBe(302);
    expect(back.headers.get('location')).toBe(`${APP}/view/a/b?x=1`);
    expect(github.exchanges[0]?.codeVerifier).toMatch(/^.{43}$/);
    const me = await request('/api/v1/auth/me', getCookies(back));
    expect(me.status).toBe(200);
    expect(me.headers.get('cache-control')).toBe('no-store');
    expect(await me.json()).toMatchObject(USER_ROW);
  });

  it('refuses a user who is not on the list, also one who took over the username', async () => {
    github.profile = { ...PROFILE, id: 999 };
    const { state, cookie } = await start();
    const back = await request(`/api/v1/auth/callback?code=good-code&state=${state}`, cookie);
    expect(back.headers.get('location')).toBe(`${APP}/sign-in?error=not_allowed`);
    expect(getCookies(back)).not.toContain('session=');
  });

  it('reports a cancelled sign-in', async () => {
    const { state, cookie } = await start();
    const back = await request(`/api/v1/auth/callback?error=access_denied&state=${state}`, cookie);
    expect(back.headers.get('location')).toBe(`${APP}/sign-in?error=cancelled`);
  });

  it('does not ask GitHub if this browser did not start the sign-in', async () => {
    const first = await start();
    const second = await start();
    const attempts = [
      [first.state, ''],
      ['', first.cookie],
      [second.state, first.cookie],
      [first.state, `sign-in=${auth.createSession(USER_ROW.id)}`],
    ];
    for (const [state, cookie] of attempts) {
      const back = await request(`/api/v1/auth/callback?code=good-code&state=${state}`, cookie);
      expect(back.headers.get('location')).toBe(`${APP}/sign-in?error=failed`);
    }
    time += SIGN_IN_TIME_MS;
    const late = await request(
      `/api/v1/auth/callback?code=good-code&state=${first.state}`,
      first.cookie,
    );
    expect(late.headers.get('location')).toBe(`${APP}/sign-in?error=failed`);
    expect(github.exchanges).toEqual([]);
  });

  it('reports an error of GitHub', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    const { state, cookie } = await start();
    const back = await request(`/api/v1/auth/callback?code=bad-code&state=${state}`, cookie);
    expect(back.headers.get('location')).toBe(`${APP}/sign-in?error=failed`);
    expect(log.mock.calls.flat().join(' ')).not.toContain('bad-code');
  });

  it.each(['https://evil.example', '//evil.example', '/\\evil.example', 'javascript:alert(1)', ''])(
    'refuses to return to %j',
    async (returnTo) => {
      const response = await request(`/api/v1/auth/login?returnTo=${encodeURIComponent(returnTo)}`);
      expect(response.status).toBe(400);
    },
  );
});

describe('session', () => {
  const getSession = (): string => `other=1; session=${auth.createSession(USER_ROW.id)}`;

  it('ends after its time', async () => {
    const session = getSession();
    time += SESSION_TIME_MS - 1;
    expect((await request('/api/v1/auth/me', session)).status).toBe(200);
    time += 1;
    expect((await request('/api/v1/auth/me', session)).status).toBe(401);
  });

  it('ends when the user is removed from the list', async () => {
    const session = getSession();
    await writeFile(path.join(folder, 'user.json'), '[]');
    expect((await request('/api/v1/auth/me', session)).status).toBe(401);
  });

  it('cannot be created from the cookie of a sign-in', async () => {
    const { cookie } = await start();
    const response = await request('/api/v1/auth/me', cookie.replace('sign-in=', 'session='));
    expect(response.status).toBe(401);
  });

  it('is removed when signing out', async () => {
    const response = await request('/api/v1/auth/logout', getSession(), 'POST');
    expect(response.status).toBe(204);
    expect(response.headers.get('set-cookie')).toMatch(/^session=;.*Expires=Thu, 01 Jan 1970/);
  });

  it('is needed for every described path, and for unknown ones', async () => {
    const { paths } = load(readFileSync('openapi.yaml', 'utf8')) as {
      paths: Record<string, Record<string, { security?: unknown[] }>>;
    };
    const operations = Object.entries(paths).flatMap(([urlPath, methods]) =>
      Object.entries(methods)
        .filter(([, operation]) => operation.security === undefined)
        .map(([method]) => [method.toUpperCase(), urlPath] as const),
    );
    expect(operations.length).toBeGreaterThan(5);
    for (const [method, urlPath] of [...operations, ['GET', '/api/unknown'] as const]) {
      const response = await request(urlPath, '', method);
      expect([method, urlPath, response.status]).toEqual([method, urlPath, 401]);
    }
  });
});

describe('addUser', () => {
  beforeEach(() => ensureSystemDefaults(dataSource));

  it('adds a user, and later changes only the role', async () => {
    await writeFile(path.join(folder, 'user.json'), '[]');
    expect(await addUser(github, dataSource, 'octocat')).toMatchObject(USER_ROW);
    await dataSource.update('user', USER_ROW.id, { organizationId: 'sales' });
    await addUser(github, dataSource, 'octocat', 'administrator');
    expect(await dataSource.find('user')).toMatchObject({
      isOk: true,
      data: [{ ...USER_ROW, role: 'administrator', organizationId: 'sales' }],
    });
  });

  it.each([
    [undefined, undefined, 'Usage'],
    ['../user', undefined, 'Usage'],
    ['octocat', 'admin', 'There is no role admin'],
    ['nobody', undefined, 'no account nobody'],
  ])('rejects %s %s', async (login, role, message) => {
    await expect(addUser(github, dataSource, login, role)).rejects.toThrow(message);
  });
});
