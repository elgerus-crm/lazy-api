import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';

import type { Express } from 'express';
import { container } from 'tsyringe';

import type { IGithubClient } from '@api/auth/github-client.ts';
import { createTestAuth, USER_ROW } from '@api/auth/testing/test-auth.ts';
import { DATA_FOLDERS } from '@api/service/data-folders.ts';
import { DATA_STORAGE } from '@api/service/data/data-storage.ts';
import type { DataStorage } from '@api/service/data/data-storage.ts';
import { GenericDataSourceService } from '@api/service/data/generic-data-source.service.ts';
import { ensureSystemDefaults } from '@api/service/system-defaults.ts';
import { createApp } from '../app.ts';

export const USER_ID = USER_ROW.id;
export const ADMINISTRATOR_ID = 'github_1';

export interface ITestResponse {
  status: number;
  body: unknown;
}

export interface ITestServer {
  /** Reaches the records of all organizations. */
  dataSource: GenericDataSourceService;
  /** Sends a request as the given user, or without a session. */
  request(
    userId: string | undefined,
    method: string,
    urlPath: string,
    body?: unknown,
  ): Promise<ITestResponse>;
  /** Changes a table of the examples, as if someone had edited the file. */
  editTable(name: string, edit: (rows: Record<string, unknown>[]) => void): Promise<void>;
  stop(): Promise<void>;
}

export interface ITestServerOptions {
  /** A free port if left out. */
  port?: number;
  appOrigin?: string;
  github?: IGithubClient;
  addRoutes?: (app: Express) => void;
  /** Where the rows are, instead of files in the temporary folder. */
  storage?: DataStorage;
}

/** The real application with a copy of the example tables, a user and an administrator. */
export async function startTestServer({
  port: chosenPort = 0,
  appOrigin,
  github,
  addRoutes,
  storage,
}: ITestServerOptions = {}): Promise<ITestServer> {
  const folder = await mkdtemp(path.join(tmpdir(), 'lazy-api-server-'));
  const examples = path.join(folder, 'examples');
  await cp(path.join(process.cwd(), 'examples'), examples, { recursive: true });
  container.clearInstances();
  container.register(DATA_FOLDERS, { useValue: { examples, data: path.join(folder, 'data') } });
  if (storage !== undefined) container.register(DATA_STORAGE, { useValue: storage });

  const dataSource = container.resolve(GenericDataSourceService);
  await ensureSystemDefaults(dataSource);
  await dataSource.create('user', USER_ROW);
  await dataSource.create('user', {
    id: ADMINISTRATOR_ID,
    name: 'Admin',
    login: 'admin',
    role: 'administrator',
  });
  const auth = createTestAuth(dataSource, github, undefined, appOrigin);
  const server = await new Promise<Server>((resolve) => {
    const started = createApp(auth, addRoutes).listen(chosenPort, () => resolve(started));
  });
  const { port } = server.address() as AddressInfo;

  return {
    dataSource: dataSource.withAccess('all'),
    async request(userId, method, urlPath, body) {
      const cookie = userId === undefined ? '' : `session=${auth.createSession(userId)}`;
      const response = await fetch(`http://localhost:${port}${urlPath}`, {
        method,
        headers: { cookie, 'content-type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      const text = await response.text();
      return { status: response.status, body: text === '' ? undefined : JSON.parse(text) };
    },
    async editTable(name, edit) {
      const file = path.join(examples, `${name}.json`);
      const rows = JSON.parse(await readFile(file, 'utf8')) as Record<string, unknown>[];
      edit(rows);
      await writeFile(file, JSON.stringify(rows));
    },
    async stop() {
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
        server.closeAllConnections();
      });
      await rm(folder, { recursive: true, force: true });
    },
  };
}
