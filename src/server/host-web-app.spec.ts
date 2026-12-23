import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';
import { container } from 'tsyringe';

import { createTestAuth, USER_ROW } from '@api/auth/testing/test-auth.ts';
import { DATA_FOLDERS } from '@api/services/data-folders.ts';
import { GenericDataSourceService } from '@api/services/data/generic-data-source.service.ts';
import { createApp } from '../app.ts';
import { hostWebApp, NOT_BUILT_MESSAGE } from './host-web-app.ts';

const PAGE = '<app-root></app-root>';
const HTML = 'text/html,*/*;q=0.8';

let folder: string;
let webRoot: string;
let server: Server;
let wasBuilt: boolean;
let session: string;

async function build(): Promise<void> {
  await mkdir(webRoot, { recursive: true });
  await writeFile(path.join(webRoot, 'index.html'), PAGE);
  await writeFile(path.join(webRoot, 'main.js'), 'start();');
}

async function start(): Promise<void> {
  container.clearInstances();
  container.register(DATA_FOLDERS, {
    useValue: { examples: path.join(process.cwd(), 'examples'), data: path.join(folder, 'data') },
  });
  const dataSource = container.resolve(GenericDataSourceService);
  await dataSource.upsert('user', USER_ROW);
  const auth = createTestAuth(dataSource);
  session = `session=${auth.createSession(USER_ROW.id)}`;
  const app = createApp(auth, (created) => {
    wasBuilt = hostWebApp(created, webRoot);
  });
  await new Promise<void>((resolve) => {
    server = app.listen(0, () => resolve());
  });
}

async function get(
  urlPath: string,
  accept = HTML,
  cookie = '',
): Promise<{ status: number; text: string }> {
  const { port } = server.address() as AddressInfo;
  const response = await fetch(`http://localhost:${port}${urlPath}`, {
    headers: { accept, cookie },
  });
  return { status: response.status, text: await response.text() };
}

beforeEach(async () => {
  folder = await mkdtemp(path.join(tmpdir(), 'lazy-api-web-'));
  // A hidden folder, because Express refuses to send files from one by default.
  webRoot = path.join(folder, '.checkout', 'dist-web');
});

afterEach(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await rm(folder, { recursive: true, force: true });
});

describe('hostWebApp', () => {
  it.each(['/', '/view/account-view/acc_67890', '/view/contact-list-view?record=con_1'])(
    'returns the application for the page %s without a session',
    async (urlPath) => {
      await build();
      await start();
      expect(wasBuilt).toBe(true);
      expect(await get(urlPath)).toEqual({ status: 200, text: PAGE });
    },
  );

  it('returns files, and 404 for a missing one', async () => {
    await build();
    await start();
    expect(await get('/main.js', '*/*')).toEqual({ status: 200, text: 'start();' });
    const missing = await get('/chunk-old.js', '*/*');
    expect(missing.status).toBe(404);
    expect(missing.text).not.toContain(PAGE);
  });

  it('never returns a page for a path below /api', async () => {
    await build();
    await start();
    const { status, text } = await get('/api/v1/unknown', HTML, session);
    expect(status).toBe(404);
    expect(JSON.parse(text)).toEqual({ code: 404, message: 'Path not found' });
    expect((await get('/api/v1/unknown')).status).toBe(401);
  });

  it('explains how to build, and serves a later build without a restart', async () => {
    await start();
    expect(wasBuilt).toBe(false);
    expect(await get('/')).toEqual({ status: 503, text: NOT_BUILT_MESSAGE });
    await build();
    expect(await get('/')).toEqual({ status: 200, text: PAGE });
  });
});
