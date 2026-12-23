import 'reflect-metadata';

import { container } from 'tsyringe';

import './ioc.ts';
import { GithubClient } from '@api/auth/github-client.ts';
import { addUser } from '@api/auth/users.ts';
import { DATA_STORAGE } from '@api/service/data/data-storage.ts';
import type { DataStorage } from '@api/service/data/data-storage.ts';
import { GenericDataSourceService } from '@api/service/data/generic-data-source.service.ts';
import { ensureSystemDefaults } from '@api/service/system-defaults.ts';
import { readSettings } from './settings.ts';

const [login, role] = process.argv.slice(2);
readSettings();
try {
  const dataSource = container.resolve(GenericDataSourceService);
  await ensureSystemDefaults(dataSource);
  const user = await addUser(new GithubClient(), dataSource, login, role);
  console.log(`${user.login} (${user.name}) can now sign in as ${user.role}`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await container.resolve<DataStorage>(DATA_STORAGE).close();
}
