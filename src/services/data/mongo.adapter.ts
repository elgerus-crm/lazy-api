import { MongoServerError, ObjectId } from 'mongodb';
import type { Collection, Db, Document } from 'mongodb';

import type { EntityRow } from '@api/model/metadata/general/entity-row.ts';
import type { Result } from '@api/model/metadata/general/result.ts';
import { BaseAdapter } from './base.adapter.ts';
import type { RowChange, RowResult, RowsResult } from './base.adapter.ts';
import { DELETED_FIELD, fail } from './data-source.adapter.ts';
import type { DataSourceError, INeighbours, IParsedQuery, ISort } from './data-source.adapter.ts';
import { comparesTexts, toField, toMongoFilter } from './mongo-filter.ts';

/** A row. Its id is the key of the document, and the server adds two values that no caller sees. */
interface IStoredRow extends Document {
  _id: string;
  /** Changes with each write, so a write notices that someone else was faster. */
  _version: number;
  /** Order in which the rows were created. */
  _order: ObjectId;
}

type SortKey = [field: string, direction: 1 | -1];

/** The same order as in `sort-rows.ts`. */
const COLLATION = { locale: 'en', strength: 2 };
const DUPLICATE_KEY = 11_000;
const MAX_ATTEMPTS = 100;

function toRow(entityType: string, stored: IStoredRow): EntityRow {
  const row: Partial<IStoredRow> = { entityType, ...stored, id: stored._id };
  delete row._id;
  delete row._version;
  delete row._order;
  return row as unknown as EntityRow;
}

function toSortKeys(sort: ISort | undefined): SortKey[] {
  if (sort === undefined) return [['_order', 1]];
  const field = toField([sort.field]);
  const direction = sort.isDescending ? -1 : 1;
  // WHY `_order` too: ids that differ only in their case are equal for the order.
  return field === '_id'
    ? [
        ['_id', direction],
        ['_order', 1],
      ]
    : [
        [field, direction],
        ['_id', 1],
        ['_order', 1],
      ];
}

/** A condition for all rows that come after the given one in the order of the keys. */
function toRowsAfter(stored: IStoredRow, [key, ...others]: readonly SortKey[]): Document {
  if (key === undefined) return { $literal: false };
  const [field, direction] = key;
  // A missing value sorts like null, but only a comparison with null finds it.
  const values = [
    { $ifNull: [`$${field}`, null] },
    { $literal: (stored[field] as unknown) ?? null },
  ];
  return {
    $or: [
      { [direction === 1 ? '$gt' : '$lt']: values },
      { $and: [{ $eq: values }, toRowsAfter(stored, others)] },
    ],
  };
}

/** Keeps each entity type in a collection named after it. */
export class MongoAdapter extends BaseAdapter {
  private readonly database: Db;

  constructor(database: Db) {
    super();
    this.database = database;
  }

  find(entityType: string, query: IParsedQuery): Promise<RowsResult> {
    const { sort, offset = 0, limit = 0 } = query;
    return this.run(entityType, async (rows) => {
      const found = await rows
        .find(await this.toMatch(rows, query), this.getOptions(sort))
        .sort(toSortKeys(sort))
        .skip(offset)
        .limit(limit)
        .toArray();
      return { isOk: true, data: found.map((stored) => toRow(entityType, stored)) };
    });
  }

  count(entityType: string, { filter }: IParsedQuery): Promise<Result<number, DataSourceError>> {
    return this.run(entityType, async (rows) => ({
      isOk: true,
      data: await rows.countDocuments(await this.toMatch(rows, { filter })),
    }));
  }

  findNeighbours(
    entityType: string,
    id: string,
    query: Pick<IParsedQuery, 'filter' | 'sort'>,
  ): Promise<Result<INeighbours, DataSourceError>> {
    return this.run(entityType, async (rows) => {
      const options = this.getOptions(query.sort);
      const match = await this.toMatch(rows, query);
      const stored = await rows.findOne({ _id: id });
      if (stored === null) return { isOk: true, data: {} };
      const isListed = await rows.findOne({ $and: [match, { _order: stored._order }] }, options);
      if (isListed === null) return { isOk: true, data: {} };

      const findNext = (keys: SortKey[]): Promise<IStoredRow | null> =>
        rows.findOne(
          { $and: [match, { $expr: toRowsAfter(stored, keys) }] },
          { ...options, sort: keys },
        );
      const keys = toSortKeys(query.sort);
      const [previous, next] = await Promise.all([
        findNext(keys.map(([field, direction]) => [field, direction === 1 ? -1 : 1])),
        findNext(keys),
      ]);
      return {
        isOk: true,
        data: {
          ...(previous === null ? {} : { previousId: previous._id }),
          ...(next === null ? {} : { nextId: next._id }),
        },
      };
    });
  }

  get(entityType: string, id: string): Promise<RowResult> {
    return this.run(entityType, async (rows) => {
      const stored = await rows.findOne({ _id: id, [DELETED_FIELD]: { $exists: false } });
      return stored === null
        ? this.notFound(entityType, id)
        : { isOk: true, data: toRow(entityType, stored) };
    });
  }

  /** If someone else changed the row since it was read, it starts again with the new row. */
  protected write(entityType: string, id: string, change: RowChange): Promise<RowResult> {
    return this.run(entityType, async (rows) => {
      for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
        const stored = await rows.findOne({ _id: id });
        const isMissing = stored === null || stored[DELETED_FIELD] !== undefined;
        const changed = change(isMissing ? undefined : toRow(entityType, stored));
        if (!changed.isOk) return changed;
        // A filter can also ask for the type, as in the JSON files.
        const { id: _id, ...fields } = { entityType, ...changed.data };
        const isSaved =
          stored === null
            ? await this.insert(rows, { ...fields, _id, _version: 1, _order: new ObjectId() })
            : await this.replace(rows, stored, fields);
        if (isSaved) return changed;
      }
      return fail('storage_error', `${entityType} ${id} is changed by too many others`);
    });
  }

  /** Returns false if the id exists by now. */
  private async insert(rows: Collection<IStoredRow>, row: IStoredRow): Promise<boolean> {
    try {
      await rows.insertOne(row);
      return true;
    } catch (error) {
      if (error instanceof MongoServerError && error.code === DUPLICATE_KEY) return false;
      throw error;
    }
  }

  /** Returns false if the row is no longer the stored one. */
  private async replace(
    rows: Collection<IStoredRow>,
    { _id, _version, _order }: IStoredRow,
    fields: object,
  ): Promise<boolean> {
    const { matchedCount } = await rows.replaceOne(
      { _id, _version },
      { ...fields, _version: _version + 1, _order },
    );
    return matchedCount === 1;
  }

  /** The filter of a query, without the deleted rows unless the query asks for them. */
  private async toMatch(
    rows: Collection<IStoredRow>,
    { filter, sort, includesDeleted }: IParsedQuery,
  ): Promise<Document> {
    const deleted = includesDeleted === true ? {} : { [DELETED_FIELD]: { $exists: false } };
    if (filter === undefined) return deleted;
    const isSorted = sort !== undefined;
    if (!isSorted || !comparesTexts(filter)) {
      return { $and: [deleted, toMongoFilter(filter, isSorted)] };
    }
    // WHY: the text order of a sorted query would also change the filter, so the filter runs first.
    const found = await rows
      .find({ $and: [deleted, toMongoFilter(filter, false)] }, { projection: { _order: 1 } })
      .toArray();
    return { _order: { $in: found.map(({ _order }) => _order) } };
  }

  private getOptions(sort: ISort | undefined): { collation?: typeof COLLATION } {
    return sort === undefined ? {} : { collation: COLLATION };
  }

  private async run<T>(
    entityType: string,
    work: (rows: Collection<IStoredRow>) => Promise<Result<T, DataSourceError>>,
  ): Promise<Result<T, DataSourceError>> {
    const checked = this.checkType(entityType);
    if (!checked.isOk) return checked;
    try {
      return await work(this.database.collection<IStoredRow>(entityType));
    } catch (error) {
      return fail('storage_error', `MongoDB failed for ${entityType}: ${String(error)}`, error);
    }
  }
}
