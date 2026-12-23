import type { Result } from '@api/model/metadata/general/result.ts';
import type { DataSourceError, IDataSourceAdapter } from './data/data-source.adapter.ts';
import { METADATA_TABLES } from './data/entity-schemas.ts';
import type { EntitySchemas } from './data/entity-schemas.ts';
import { GenericDataSourceService } from './data/generic-data-source.service.ts';
import { LocalJsonAdapter } from './data/local-json.adapter.ts';

/** A data model whose tables can be filled. */
export interface ISeedTarget {
  name: string;
  /** Folder with its example rows. */
  examples: string;
  adapter: IDataSourceAdapter;
  schemas: EntitySchemas;
}

export interface ISeedOptions {
  /** Fills only the metadata tables, and replaces the rows that they have. */
  replacesMetadata: boolean;
  /** Called before rows are replaced. Nothing changes if it returns false. */
  confirm: (question: string) => Promise<boolean>;
}

export interface ISeededTable {
  model: string;
  entityType: string;
  rows: number;
}

function unwrap<T>(result: Result<T, DataSourceError>): T {
  if (!result.isOk) throw new Error(result.error.message);
  return result.data;
}

async function countAll(adapter: IDataSourceAdapter, entityType: string): Promise<number> {
  return unwrap(await adapter.find(entityType, { includesDeleted: true })).length;
}

function openExamples({ examples, schemas }: ISeedTarget): GenericDataSourceService {
  const adapter = new LocalJsonAdapter({ examples, data: examples });
  return new GenericDataSourceService(adapter, schemas).withAccess('all');
}

/** Fills the empty tables of a model. Tables with rows, even deleted ones, stay as they are. */
async function fillEmptyTables(target: ISeedTarget): Promise<ISeededTable[]> {
  const examples = openExamples(target);
  const dataSource = new GenericDataSourceService(target.adapter, target.schemas).withAccess('all');
  // The tables are filled at the same time, but the rows of each one keep their order.
  const filled = await Promise.all(
    target.schemas.list().map(async (entityType): Promise<ISeededTable[]> => {
      const rows = unwrap(await examples.find(entityType));
      if (rows.length === 0 || (await countAll(target.adapter, entityType)) > 0) return [];
      for (const row of rows) unwrap(await dataSource.create(entityType, row));
      return [{ model: target.name, entityType, rows: rows.length }];
    }),
  );
  return filled.flat();
}

/** Gives the metadata tables of a model exactly the example rows. */
async function replaceMetadata(target: ISeedTarget): Promise<ISeededTable[]> {
  const examples = openExamples(target);
  const dataSource = new GenericDataSourceService(target.adapter, target.schemas);
  return Promise.all(
    [...METADATA_TABLES].map(async (entityType): Promise<ISeededTable> => {
      const rows = unwrap(await examples.find(entityType));
      const ids = new Set(rows.map(({ id }) => id));
      const old = unwrap(await target.adapter.find(entityType, {}));
      for (const row of rows) unwrap(await dataSource.upsert(entityType, row));
      for (const { id } of old) {
        if (!ids.has(id)) unwrap(await dataSource.delete(entityType, id));
      }
      return { model: target.name, entityType, rows: rows.length };
    }),
  );
}

/** Copies the example rows into the storage. Returns the tables that it changed. */
export async function seed(
  targets: readonly ISeedTarget[],
  { replacesMetadata, confirm }: ISeedOptions,
): Promise<ISeededTable[]> {
  if (replacesMetadata) {
    let stored = 0;
    for (const { adapter } of targets) {
      for (const entityType of METADATA_TABLES) stored += await countAll(adapter, entityType);
    }
    const question = `This replaces ${stored} rows of the metadata tables. Changes made in the application get lost.`;
    if (stored > 0 && !(await confirm(question))) return [];
  }
  const seeded: ISeededTable[] = [];
  for (const target of targets) {
    seeded.push(...(await (replacesMetadata ? replaceMetadata(target) : fillEmptyTables(target))));
  }
  return seeded;
}
