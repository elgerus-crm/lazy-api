import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import { MongoClient } from 'mongodb';
import type { Db } from 'mongodb';
import type { MongoMemoryServer } from 'mongodb-memory-server-core';

import type { EntityRow } from '@api/model/metadata/general/entity-row.ts';
import type { IDataSourceAdapter, IParsedQuery } from './data-source.adapter.ts';
import { EntitySchemas } from './entity-schemas.ts';
import { LocalJsonAdapter } from './local-json.adapter.ts';
import { MongoAdapter } from './mongo.adapter.ts';
import type { Filter, FilterOperator } from './rsql-filter.ts';
import { describeDataSource } from './testing/data-source.contract.ts';
import { MONGO_START_TIMEOUT, startMongo } from './testing/mongo-server.ts';

let server: MongoMemoryServer;
let client: MongoClient;
let databases = 0;

function createDatabase(): Db {
  databases += 1;
  return client.db(`test_${databases}`);
}

beforeAll(async () => {
  server = await startMongo();
  client = await new MongoClient(server.getUri(), { ignoreUndefined: true }).connect();
}, MONGO_START_TIMEOUT);

afterAll(async () => {
  await client.close();
  await server.stop();
});

describeDataSource('MongoAdapter', () => Promise.resolve(new MongoAdapter(createDatabase())));

describe('MongoAdapter', () => {
  it('keeps the changes of two servers', async () => {
    const database = createDatabase();
    const first = new MongoAdapter(database);
    const second = new MongoAdapter(database);
    await first.create('account', { id: '1', name: 'A' });
    const fields = Array.from({ length: 20 }, (_value, index) => `field${index}`);
    const results = await Promise.all(
      fields.map((field, index) =>
        (index % 2 === 0 ? first : second).update('account', '1', { [field]: 1 }),
      ),
    );
    expect(results.every((result) => result.isOk)).toBe(true);
    const row = await first.get('account', '1');
    expect(Object.keys(row.isOk ? row.data : {})).toEqual(expect.arrayContaining(fields));
  });

  it('shows none of its own values', async () => {
    const adapter = new MongoAdapter(createDatabase());
    const row = { id: '1', name: 'A', entityType: 'account' } as EntityRow;
    await adapter.create('account', row);
    expect(await adapter.get('account', '1')).toEqual({ isOk: true, data: row });
  });

  it.each(['../account', 'Account', '', 'system.users', '$cmd'])(
    'refuses the type "%s"',
    async (type) => {
      expect(await new MongoAdapter(createDatabase()).find(type, {})).toMatchObject({
        isOk: false,
        error: { code: 'unknown_type' },
      });
    },
  );

  it('reports that the database cannot be reached', async () => {
    const lost = new MongoClient('mongodb://127.0.0.1:1', { serverSelectionTimeoutMS: 50 });
    expect(await new MongoAdapter(lost.db('test')).get('account', '1')).toMatchObject({
      isOk: false,
      error: { code: 'storage_error' },
    });
    await lost.close();
  });
});

describe('MongoAdapter and LocalJsonAdapter', () => {
  const examples = path.resolve('examples');
  const json = new LocalJsonAdapter({ examples, data: examples });
  const schemas = EntitySchemas.fromFile('openapi.yaml');
  let mongo: IDataSourceAdapter;
  let tables: string[];

  beforeAll(async () => {
    mongo = new MongoAdapter(createDatabase());
    const files = (await readdir(examples)).map((file) => path.basename(file, '.json'));
    tables = files.filter((name) => schemas.has(name));
    await Promise.all(
      tables.map(async (table) => {
        const file = await readFile(path.join(examples, `${table}.json`), 'utf8');
        for (const row of JSON.parse(file) as EntityRow[]) await mongo.create(table, row);
      }),
    );
  });

  const find = async (
    adapter: IDataSourceAdapter,
    table: string,
    query: IParsedQuery,
  ): Promise<unknown> => {
    const rows = await adapter.find(table, query);
    return rows.isOk ? rows.data.map(({ id }) => id) : rows.error;
  };

  /** Fields of the examples with each of their values, also in nested values. */
  async function listFields(
    table: string,
  ): Promise<[path: string[], values: Set<string | number | boolean>][]> {
    const fields = new Map<string, Set<string | number | boolean>>();
    const collect = (value: unknown, name: string): void => {
      if (Array.isArray(value)) for (const item of value) collect(item, name);
      else if (typeof value === 'object' && value !== null) {
        for (const [key, item] of Object.entries(value))
          collect(item, name === '' ? key : `${name}.${key}`);
      } else if (
        typeof value === 'string' ||
        typeof value === 'number' ||
        typeof value === 'boolean'
      ) {
        fields.set(name, (fields.get(name) ?? new Set()).add(value));
      }
    };
    const rows = await json.find(table, {});
    if (rows.isOk) collect(rows.data, '');
    return [...fields].map(([name, values]) => [name.split('.'), values]);
  }

  it('have the same rows', async () => {
    expect(tables.length).toBeGreaterThan(30);
    for (const table of tables) {
      expect([table, await mongo.find(table, {})]).toEqual([table, await json.find(table, {})]);
    }
  });

  it('sort in the same way', async () => {
    for (const table of tables) {
      for (const [[field = '']] of (await listFields(table)).filter(
        ([names]) => names.length === 1,
      )) {
        if (!schemas.isSortable(table, field)) continue;
        for (const isDescending of [false, true]) {
          const query = { sort: { field, isDescending } };
          expect([table, query, await find(mongo, table, query)]).toEqual([
            table,
            query,
            await find(json, table, query),
          ]);
        }
      }
    }
  });

  it('filter in the same way, sorted or not', async () => {
    const operators: FilterOperator[] = [
      '==',
      '!=',
      '>',
      '>=',
      '<',
      '<=',
      '=in=',
      '=out=',
      '=contains=',
    ];
    const sort = { field: 'name', isDescending: false };
    for (const table of tables) {
      const queries: IParsedQuery[] = [];
      for (const [names, values] of await listFields(table)) {
        const kind = schemas.getFieldKind(table, names);
        const [first] = values;
        if (kind === undefined || first === undefined) continue;
        const value = kind === 'date' ? Date.parse(String(first)) : first;
        const filters: Filter[] = [{ type: 'missing', path: names }];
        for (const operator of operators) {
          if (operator === '=contains=' && kind !== 'string') continue;
          filters.push({ type: 'condition', path: names, kind, operator, values: [value] });
        }
        if (typeof value === 'string') {
          const upper = [value.toUpperCase()];
          filters.push({ type: 'condition', path: names, kind, operator: '==', values: upper });
          filters.push({
            type: 'condition',
            path: names,
            kind,
            operator: '=contains=',
            values: upper,
          });
        }
        queries.push(...filters.flatMap((filter) => [{ filter }, { filter, sort }]));
      }
      const results = await Promise.all(
        queries.map(async (query) => [query, await find(mongo, table, query)]),
      );
      const expected = await Promise.all(
        queries.map(async (query) => [query, await find(json, table, query)]),
      );
      expect([table, results]).toEqual([table, expected]);
    }
  }, 60_000);
});
