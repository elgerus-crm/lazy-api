import 'reflect-metadata';

import { container } from 'tsyringe';

import '../src/ioc.ts';
import { GithubClient } from '../src/auth/github-client.ts';
import { addUser } from '../src/auth/users.ts';
import { DATA_STORAGE } from '../src/services/data/data-storage.ts';
import type { DataStorage } from '../src/services/data/data-storage.ts';
import { GenericDataSourceService } from '../src/services/data/generic-data-source.service.ts';
import { ensureSystemDefaults } from '../src/services/system-defaults.ts';
import { readSettings } from '../src/settings.ts';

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
