import type { EntityRow } from '@api/model/metadata/general/entity-row.ts';
import type { Result } from '@api/model/metadata/general/result.ts';
import { DELETED_FIELD, fail } from './data-source.adapter.ts';
import type {
  DataSourceError,
  EntityChanges,
  EntityCheck,
  IDataSourceAdapter,
  INeighbours,
  IParsedQuery,
} from './data-source.adapter.ts';

export type RowsResult = Result<EntityRow[], DataSourceError>;
export type RowResult = Result<EntityRow, DataSourceError>;

/** Calculates the new row from the stored one, which is undefined if it is missing or deleted. */
export type RowChange = (current: EntityRow | undefined) => RowResult;

/** What each kind of write means. The adapters only differ in how they read and store a row. */
export abstract class BaseAdapter implements IDataSourceAdapter {
  abstract find(entityType: string, query: IParsedQuery): Promise<RowsResult>;
  abstract count(entityType: string, query: IParsedQuery): Promise<Result<number, DataSourceError>>;
  abstract findNeighbours(
    entityType: string,
    id: string,
    query: Pick<IParsedQuery, 'filter' | 'sort'>,
  ): Promise<Result<INeighbours, DataSourceError>>;
  abstract get(entityType: string, id: string): Promise<RowResult>;

  create(entityType: string, row: EntityRow): Promise<RowResult> {
    return this.write(entityType, row.id, (current) =>
      current === undefined
        ? { isOk: true, data: row }
        : fail('conflict', `${entityType} ${row.id} already exists`),
    );
  }

  update(
    entityType: string,
    id: string,
    changes: EntityChanges,
    check?: EntityCheck,
  ): Promise<RowResult> {
    return this.write(entityType, id, (current) => {
      if (current === undefined) return this.notFound(entityType, id);
      const merged = { ...current, ...changes, id };
      const checked = check?.(merged);
      return checked?.isOk === false ? checked : { isOk: true, data: merged };
    });
  }

  upsert(entityType: string, row: EntityRow): Promise<RowResult> {
    return this.write(entityType, row.id, () => ({ isOk: true, data: row }));
  }

  async delete(
    entityType: string,
    id: string,
    check?: EntityCheck,
  ): Promise<Result<void, DataSourceError>> {
    const deleted = await this.write(entityType, id, (current) => {
      if (current === undefined) return this.notFound(entityType, id);
      const checked = check?.(current);
      return checked?.isOk === false
        ? checked
        : { isOk: true, data: { ...current, [DELETED_FIELD]: new Date().toISOString() } };
    });
    return deleted.isOk ? { isOk: true, data: undefined } : deleted;
  }

  /**
   * Stores the result of `change`. The stored row must still be the one that `change` received, so an
   * adapter may call `change` more than once.
   */
  protected abstract write(entityType: string, id: string, change: RowChange): Promise<RowResult>;

  /** WHY: the type becomes the name of a file or a collection, so it must not lead to another one. */
  protected checkType(entityType: string): Result<void, DataSourceError> {
    return /^[a-z0-9_]+$/.test(entityType)
      ? { isOk: true, data: undefined }
      : fail('unknown_type', `Invalid entity type ${entityType}`);
  }

  protected notFound(entityType: string, id: string): { isOk: false; error: DataSourceError } {
    return fail('not_found', `${entityType} ${id} not found`);
  }
}
