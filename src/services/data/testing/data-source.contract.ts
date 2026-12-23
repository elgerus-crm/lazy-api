import { beforeEach, describe, expect, it } from '@jest/globals';

import type { EntityRow } from '@api/model/metadata/general/entity-row.ts';
import { fail } from '../data-source.adapter.ts';
import type { EntityCheck, IDataSourceAdapter } from '../data-source.adapter.ts';
import type { Filter, FilterOperator } from '../rsql-filter.ts';

const TYPE = 'account';

function createRow(id: string, fields: object = {}): EntityRow {
  return { id, name: `Account ${id}`, entityType: TYPE, attributes: {}, ...fields };
}

/**
 * Describes how every adapter must behave. Call it in the spec of an adapter. `createAdapter` returns
 * an adapter without any accounts.
 */
export function describeDataSource(
  name: string,
  createAdapter: () => Promise<IDataSourceAdapter>,
): void {
  describe(`${name} as data source`, () => {
    let adapter: IDataSourceAdapter;

    beforeEach(async () => {
      adapter = await createAdapter();
    });

    it('finds nothing when there are no rows', async () => {
      expect(await adapter.find(TYPE, {})).toEqual({ isOk: true, data: [] });
    });

    it('creates a row once', async () => {
      const row = createRow('1', { tags: ['a'], address: { city: 'Bilbao' } });
      expect(await adapter.create(TYPE, row)).toEqual({ isOk: true, data: row });
      expect(await adapter.get(TYPE, '1')).toEqual({ isOk: true, data: row });
      expect(await adapter.create(TYPE, createRow('1', { name: 'Other' }))).toMatchObject({
        isOk: false,
        error: { code: 'conflict' },
      });
      expect(await adapter.get(TYPE, '1')).toEqual({ isOk: true, data: row });
    });

    it('creates only one of several simultaneous rows with the same id', async () => {
      const results = await Promise.all(
        ['a', 'b', 'c'].map((label) => adapter.create(TYPE, createRow('1', { name: label }))),
      );
      expect(results.filter((result) => result.isOk)).toHaveLength(1);
    });

    it('updates only the given fields', async () => {
      await adapter.create(TYPE, createRow('1', { email: 'old@example.com', isActive: true }));
      const expected = createRow('1', { email: 'new@example.com', isActive: true });
      expect(await adapter.update(TYPE, '1', { email: 'new@example.com' })).toEqual({
        isOk: true,
        data: expected,
      });
      expect(await adapter.get(TYPE, '1')).toEqual({ isOk: true, data: expected });
    });

    it('writes nothing if the check of the merged row fails', async () => {
      await adapter.create(TYPE, createRow('1', { status: 'active', creditLimit: 0 }));
      const noCreditWhenSuspended: EntityCheck = ({ status, creditLimit }) =>
        status === 'suspended' && Number(creditLimit) > 0
          ? fail('invalid_data', 'no credit')
          : { isOk: true, data: undefined };

      const results = await Promise.all([
        adapter.update(TYPE, '1', { status: 'suspended' }, noCreditWhenSuspended),
        adapter.update(TYPE, '1', { creditLimit: 5 }, noCreditWhenSuspended),
      ]);
      expect(results.filter((result) => result.isOk)).toHaveLength(1);
      expect(results.find((result) => !result.isOk)).toMatchObject({
        error: { code: 'invalid_data', message: 'no credit' },
      });
      const stored = await adapter.get(TYPE, '1');
      expect(stored.isOk && noCreditWhenSuspended(stored.data).isOk).toBe(true);
    });

    it('replaces a complete row, or creates it', async () => {
      await adapter.upsert(TYPE, createRow('1', { email: 'old@example.com' }));
      await adapter.upsert(TYPE, createRow('1'));
      expect(await adapter.find(TYPE, {})).toEqual({ isOk: true, data: [createRow('1')] });
    });

    it('reports a missing row', async () => {
      const missing = { isOk: false, error: { code: 'not_found' } };
      expect(await adapter.get(TYPE, '1')).toMatchObject(missing);
      expect(await adapter.update(TYPE, '1', {})).toMatchObject(missing);
      expect(await adapter.find(TYPE, {})).toEqual({ isOk: true, data: [] });
    });

    it('filters before it applies offset and limit', async () => {
      for (const id of ['1', '2', '3', '4']) {
        await adapter.create(TYPE, createRow(id, { isActive: id !== '2' }));
      }
      const result = await adapter.find(TYPE, {
        filter: {
          type: 'condition',
          path: ['isActive'],
          kind: 'boolean',
          operator: '==',
          values: [true],
        },
        offset: 1,
        limit: 1,
      });
      expect(result.isOk && result.data.map((row) => row.id)).toEqual(['3']);
    });

    it('sorts texts without looking at the case, and breaks ties with the id', async () => {
      const names = { 1: 'beta', 2: 'Alpha', 3: 'alpha', 4: 'Ädler', 5: undefined };
      for (const [id, label] of Object.entries(names).toReversed()) {
        await adapter.create(TYPE, createRow(id, label === undefined ? {} : { label }));
      }
      const sort = async (isDescending: boolean, page = {}): Promise<unknown> => {
        const rows = await adapter.find(TYPE, { sort: { field: 'label', isDescending }, ...page });
        return rows.isOk && rows.data.map(({ id }) => id);
      };
      expect(await sort(false)).toEqual(['5', '4', '2', '3', '1']);
      expect(await sort(true)).toEqual(['1', '2', '3', '4', '5']);
      expect(await sort(false, { offset: 1, limit: 2 })).toEqual(['4', '2']);
    });

    it('sorts numbers and yes or no by their value', async () => {
      const rows = { 1: { size: 10, isOn: true }, 2: { size: 9, isOn: false }, 3: { size: -1 } };
      for (const [id, fields] of Object.entries(rows)) {
        await adapter.create(TYPE, createRow(id, fields));
      }
      const sort = async (field: string): Promise<unknown> => {
        const found = await adapter.find(TYPE, { sort: { field, isDescending: false } });
        return found.isOk && found.data.map(({ id }) => id);
      };
      expect(await sort('size')).toEqual(['3', '2', '1']);
      expect(await sort('isOn')).toEqual(['3', '2', '1']);
    });

    it('finds a part of a text, without a special meaning for any character', async () => {
      const names = { 1: 'Acme (Spain)', 2: 'ACME.', 3: 'Other' };
      for (const [id, label] of Object.entries(names)) {
        await adapter.create(TYPE, createRow(id, { label }));
      }
      const search = async (text: string): Promise<unknown> => {
        const rows = await adapter.find(TYPE, {
          filter: {
            type: 'condition',
            path: ['label'],
            kind: 'string',
            operator: '=contains=',
            values: [text],
          },
        });
        return rows.isOk && rows.data.map(({ id }) => id);
      };
      expect(await search('acme')).toEqual(['1', '2']);
      expect(await search('(S')).toEqual(['1']);
      expect(await search('.')).toEqual(['2']);
    });

    it('finds rows without a value, and combines conditions', async () => {
      await adapter.create(TYPE, createRow('1', { owner: 'a' }));
      await adapter.create(TYPE, createRow('2'));
      await adapter.create(TYPE, createRow('3', { owner: 'b' }));
      const find = async (filter: Filter): Promise<unknown> => {
        const rows = await adapter.find(TYPE, { filter });
        return rows.isOk && rows.data.map(({ id }) => id);
      };
      const missing: Filter = { type: 'missing', path: ['owner'] };
      const isIn = (values: string[]): Filter => ({
        type: 'condition',
        path: ['owner'],
        kind: 'string',
        operator: '=in=',
        values,
      });
      expect(await find(missing)).toEqual(['2']);
      expect(await find({ type: 'or', left: missing, right: isIn(['a']) })).toEqual(['1', '2']);
      expect(await find({ type: 'and', left: missing, right: isIn(['a']) })).toEqual([]);
      expect(await find(isIn([]))).toEqual([]);
    });

    it('compares texts exactly, also in a sorted list', async () => {
      const labels = { 1: 'b', 2: 'B', 3: 'a', 4: 'b\n', 5: 'a.b' };
      for (const [id, label] of Object.entries(labels)) {
        await adapter.create(TYPE, createRow(id, { label }));
      }
      for (const sort of [undefined, { field: 'label', isDescending: false }]) {
        const find = async (operator: FilterOperator, value: string): Promise<unknown> => {
          const filter: Filter = {
            type: 'condition',
            path: ['label'],
            kind: 'string',
            operator,
            values: [value],
          };
          const rows = await adapter.find(TYPE, { filter, sort });
          return rows.isOk && rows.data.map(({ id }) => id).toSorted();
        };
        expect(await find('==', 'b')).toEqual(['1']);
        expect(await find('!=', 'b')).toEqual(['2', '3', '4', '5']);
        expect(await find('=in=', 'a.b')).toEqual(['5']);
        expect(await find('>', 'a')).toEqual(['1', '4', '5']);
      }
    });

    it('compares dates by their time, with or without an hour', async () => {
      const days = { 1: '2026-05-01', 2: '2026-05-01T10:00:00Z', 3: '2026-05-02', 4: undefined };
      for (const [id, day] of Object.entries(days)) {
        await adapter.create(TYPE, createRow(id, day === undefined ? {} : { day }));
      }
      const find = async (operator: FilterOperator, day: string): Promise<unknown> => {
        const values = [Date.parse(day)];
        const rows = await adapter.find(TYPE, {
          filter: { type: 'condition', path: ['day'], kind: 'date', operator, values },
        });
        return rows.isOk && rows.data.map(({ id }) => id);
      };
      expect(await find('==', '2026-05-01')).toEqual(['1']);
      expect(await find('!=', '2026-05-01')).toEqual(['2', '3', '4']);
      expect(await find('>', '2026-05-01')).toEqual(['2', '3']);
      expect(await find('<=', '2026-05-01T10:00:00Z')).toEqual(['1', '2']);
    });

    it('finds values in lists, and treats an empty list as no value', async () => {
      await adapter.create(TYPE, createRow('1', { lines: [{ size: 1 }, { size: 5 }] }));
      await adapter.create(TYPE, createRow('2', { lines: [] }));
      await adapter.create(TYPE, createRow('3', { lines: [{ size: 2 }, {}] }));
      const path = ['lines', 'size'];
      const find = async (filter: Filter): Promise<unknown> => {
        const rows = await adapter.find(TYPE, { filter });
        return rows.isOk && rows.data.map(({ id }) => id);
      };
      const size = (operator: FilterOperator, value: number): Filter => ({
        type: 'condition',
        path,
        kind: 'number',
        operator,
        values: [value],
      });
      expect(await find(size('>', 2))).toEqual(['1']);
      expect(await find(size('!=', 5))).toEqual(['2', '3']);
      expect(await find({ type: 'missing', path })).toEqual(['2']);
    });

    it('hides a deleted row everywhere, but still finds it if asked', async () => {
      const row = createRow('1', { owner: 'a' });
      await adapter.create(TYPE, row);
      await adapter.create(TYPE, createRow('2'));
      expect(await adapter.delete(TYPE, '1')).toEqual({ isOk: true, data: undefined });

      const missing = { isOk: false, error: { code: 'not_found' } };
      expect(await adapter.get(TYPE, '1')).toMatchObject(missing);
      expect(await adapter.update(TYPE, '1', { owner: 'b' })).toMatchObject(missing);
      expect(await adapter.delete(TYPE, '1')).toMatchObject(missing);
      expect(await adapter.find(TYPE, {})).toEqual({ isOk: true, data: [createRow('2')] });
      expect(await adapter.count(TYPE, {})).toEqual({ isOk: true, data: 1 });
      const all = await adapter.find(TYPE, { includesDeleted: true });
      expect(all.isOk && all.data.find(({ id }) => id === '1')).toEqual({
        ...row,
        deletedAt: expect.stringMatching(/^\d{4}-\d\d-\d\dT/),
      });
    });

    it('can use the id of a deleted row again, without the old values', async () => {
      for (const write of ['create', 'upsert'] as const) {
        await adapter.upsert(TYPE, createRow('1', { owner: 'a' }));
        await adapter.delete(TYPE, '1');
        expect(await adapter[write](TYPE, createRow('1'))).toMatchObject({ isOk: true });
        expect(await adapter.find(TYPE, {})).toEqual({ isOk: true, data: [createRow('1')] });
      }
    });

    it('deletes nothing if the check fails or the row is missing', async () => {
      await adapter.create(TYPE, createRow('1'));
      const check: EntityCheck = ({ id }) => fail('conflict', `keep ${id}`);
      expect(await adapter.delete(TYPE, '1', check)).toMatchObject({
        error: { code: 'conflict', message: 'keep 1' },
      });
      expect((await adapter.get(TYPE, '1')).isOk).toBe(true);
      expect(await adapter.delete(TYPE, '2')).toMatchObject({ error: { code: 'not_found' } });
    });

    it('finds the rows before and after another one, in the order of `find`', async () => {
      const labels = { 1: 'b', 2: undefined, 3: 'a', 4: 'B', 5: 'c', 6: undefined, 7: 'c' };
      for (const [id, label] of Object.entries(labels)) {
        const fields = { isActive: id !== '7', ...(label === undefined ? {} : { label }) };
        await adapter.create(TYPE, createRow(id, fields));
      }
      const filter: Filter = {
        type: 'condition',
        path: ['isActive'],
        kind: 'boolean',
        operator: '==',
        values: [true],
      };
      const queries = [
        {},
        { filter },
        { filter, sort: { field: 'label', isDescending: false } },
        { filter, sort: { field: 'label', isDescending: true } },
      ];
      for (const query of queries) {
        const rows = await adapter.find(TYPE, query);
        const ids = rows.isOk ? rows.data.map(({ id }) => id) : [];
        for (const [index, id] of ids.entries()) {
          const found = await adapter.findNeighbours(TYPE, id, query);
          const { previousId, nextId } = found.isOk ? found.data : {};
          expect([id, previousId, nextId]).toEqual([id, ids[index - 1], ids[index + 1]]);
        }
      }
      const none = { isOk: true, data: {} };
      expect(await adapter.findNeighbours(TYPE, '7', { filter })).toEqual(none);
      expect(await adapter.findNeighbours(TYPE, 'x', {})).toEqual(none);
    });

    it('counts all matches', async () => {
      for (const id of ['1', '2', '3']) await adapter.create(TYPE, createRow(id));
      const filter = {
        type: 'condition',
        path: ['id'],
        kind: 'string',
        operator: '!=',
        values: ['2'],
      } as const;
      expect(await adapter.count(TYPE, {})).toEqual({ isOk: true, data: 3 });
      const query = { filter: { ...filter, path: ['id'], values: ['2'] }, limit: 1 };
      expect(await adapter.count(TYPE, query)).toEqual({ isOk: true, data: 2 });
    });

    it('keeps all of 20 simultaneous updates', async () => {
      await adapter.create(TYPE, createRow('1'));
      await adapter.create(TYPE, createRow('2'));
      const fields = Array.from({ length: 10 }, (_value, index) => `field${index}`);
      await Promise.all(
        fields.flatMap((field) => [
          adapter.update(TYPE, '1', { [field]: 'one' }),
          adapter.update(TYPE, '2', { [field]: 'two' }),
        ]),
      );
      const expected = (value: string): object =>
        Object.fromEntries(fields.map((field) => [field, value]));
      expect(await adapter.find(TYPE, {})).toEqual({
        isOk: true,
        data: [createRow('1', expected('one')), createRow('2', expected('two'))],
      });
    });
  });
}
