import 'reflect-metadata';

import { createInterface } from 'node:readline/promises';
import { parseArgs } from 'node:util';

import { container } from 'tsyringe';

import { DATA_FOLDERS } from '@api/service/data-folders.ts';
import type { IDataFolders } from '@api/service/data-folders.ts';
import { DATA_STORAGE } from '@api/service/data/data-storage.ts';
import type { DataStorage } from '@api/service/data/data-storage.ts';
import { EntitySchemas } from '@api/service/data/entity-schemas.ts';
import { MODEL_SOURCES } from '@api/service/model-registry.ts';
import type { IModelSource } from '@api/service/model-registry.ts';
import { seed } from '@api/service/seed.ts';
import './ioc.ts';
import { readSettings } from './settings.ts';

async function ask(question: string): Promise<boolean> {
  if (!process.stdin.isTTY) throw new Error(`${question} Add --yes to confirm this.`);
  const terminal = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await terminal.question(`${question} Continue? (y/N) `);
  terminal.close();
  return /^y(es)?$/i.test(answer.trim());
}

async function main(): Promise<void> {
  const { values } = parseArgs({
    options: { metadata: { type: 'boolean' }, yes: { type: 'boolean' } },
  });
  if (readSettings().DATA_SOURCE !== 'mongodb') {
    throw new Error('Only a database needs this. Set DATA_SOURCE=mongodb first; see .env.example');
  }
  const storage = container.resolve<DataStorage>(DATA_STORAGE);
  const folders = container.resolve<IDataFolders>(DATA_FOLDERS);
  try {
    const seeded = await seed(
      [
        {
          name: 'application',
          examples: folders.examples,
          adapter: storage.createAdapter(folders),
          schemas: container.resolve(EntitySchemas),
        },
        ...container.resolve<IModelSource[]>(MODEL_SOURCES).map(({ id, examples, schemas }) => ({
          name: id,
          examples,
          adapter: storage.createAdapter({ ...folders, examples }, id),
          schemas,
        })),
      ],
      {
        replacesMetadata: values.metadata === true,
        confirm: values.yes === true ? () => Promise.resolve(true) : ask,
      },
    );
    for (const { model, entityType, rows } of seeded) {
      console.log(`${model}: ${entityType}, ${rows} rows`);
    }
    if (seeded.length === 0) console.log('Nothing changed');
  } finally {
    await storage.close();
  }
}

try {
  await main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
