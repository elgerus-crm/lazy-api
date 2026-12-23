import path from 'node:path';

import { MongoClient } from 'mongodb';
import { z } from 'zod';

import type { IDataFolders } from '../data-folders.ts';
import type { IDataSourceAdapter } from './data-source.adapter.ts';
import { LocalJsonAdapter } from './local-json.adapter.ts';
import { MongoAdapter } from './mongo.adapter.ts';

const SettingsSchema = z.discriminatedUnion('DATA_SOURCE', [
  z.object({ DATA_SOURCE: z.literal('json') }),
  z.object({
    DATA_SOURCE: z.literal('mongodb'),
    MONGODB_URL: z.string().regex(/^mongodb(\+srv)?:\/\//),
    MONGODB_DATABASE: z
      .string()
      .regex(/^[\w-]{1,40}$/)
      .default('lazy_api'),
  }),
]);

const HINTS: Record<string, string> = {
  DATA_SOURCE: 'must be json or mongodb',
  MONGODB_URL: 'must be an address such as mongodb://localhost:27017',
  MONGODB_DATABASE: 'may have up to 40 letters, digits, - and _',
};

export type StorageSettings = z.infer<typeof SettingsSchema>;

/** Throws an error that names every wrong setting, but never its value: the address has a password. */
export function readStorageSettings(
  environment: Readonly<Record<string, string | undefined>>,
): StorageSettings {
  const settings = SettingsSchema.safeParse({
    ...environment,
    DATA_SOURCE: environment.DATA_SOURCE || 'json',
    MONGODB_DATABASE: environment.MONGODB_DATABASE || undefined,
  });
  if (settings.success) return settings.data;
  const names = new Set(settings.error.issues.map((issue) => String(issue.path[0])));
  const problems = [...names].map((name) => `- ${name} ${HINTS[name] ?? 'is wrong'}`);
  throw new Error(`Wrong settings; see .env.example:\n${problems.join('\n')}`);
}

export const DATA_STORAGE = Symbol('DATA_STORAGE');

/** Creates the adapters, as the settings say. All of them share one connection to the database. */
export class DataStorage {
  private readonly settings: StorageSettings;
  private readonly client?: MongoClient;

  constructor(settings: StorageSettings) {
    this.settings = settings;
    if (settings.DATA_SOURCE === 'mongodb') {
      // It connects with the first request. JSON has no undefined values, and neither do the rows.
      this.client = new MongoClient(settings.MONGODB_URL, {
        ignoreUndefined: true,
        serverSelectionTimeoutMS: 10_000,
      });
    }
  }

  /**
   * The rows of the application, or those of an additional data model.
   * WHY: each model has its own folder or database, so no model can reach the rows of another.
   */
  createAdapter({ examples, data }: IDataFolders, modelId?: string): IDataSourceAdapter {
    if (this.settings.DATA_SOURCE === 'mongodb' && this.client !== undefined) {
      const { MONGODB_DATABASE: name } = this.settings;
      return new MongoAdapter(this.client.db(modelId === undefined ? name : `${name}_${modelId}`));
    }
    return new LocalJsonAdapter({
      examples,
      data: modelId === undefined ? data : path.join(data, modelId),
    });
  }

  /** Ends the connection. WHY: a script would otherwise never end. */
  async close(): Promise<void> {
    await this.client?.close();
  }
}
