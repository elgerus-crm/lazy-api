import type { IAppError, Result } from '@api/model/metadata/general/result.ts';
import type { BaseEntity } from '@api/model/metadata/model/entity.entity.metadata.ts';
import type { Filter } from './rsql-filter.ts';

export type DataSourceError = IAppError<
  'not_found' | 'conflict' | 'invalid_query' | 'invalid_data' | 'unknown_type' | 'storage_error'
>;

/** A stored entity whose fields are only known at run time. */
export type EntityRow = BaseEntity & Record<string, unknown>;

/** New values by field name. Fields that are not mentioned stay as they are. */
export type EntityChanges = Readonly<Record<string, unknown>>;

export interface IParsedQuery {
  filter?: Filter;
  offset?: number;
  limit?: number;
}

/**
 * Storage of all entities. `GenericDataSourceService` checks types, filters and data before it calls an
 * adapter. `testing/data-source.contract.ts` describes how every adapter must behave.
 */
export interface IDataSourceAdapter {
  find(entityType: string, query: IParsedQuery): Promise<Result<EntityRow[], DataSourceError>>;
  get(entityType: string, id: string): Promise<Result<EntityRow, DataSourceError>>;
  /** Returns `conflict` if the id exists. */
  create(entityType: string, row: EntityRow): Promise<Result<EntityRow, DataSourceError>>;
  /** Merges the changes so that simultaneous updates of different fields are all kept. */
  update(
    entityType: string,
    id: string,
    changes: EntityChanges,
  ): Promise<Result<EntityRow, DataSourceError>>;
  /** Creates the entity, or replaces it completely if the id exists. */
  upsert(entityType: string, row: EntityRow): Promise<Result<EntityRow, DataSourceError>>;
}

export const DATA_SOURCE_ADAPTER = Symbol('DATA_SOURCE_ADAPTER');

export function fail(
  code: DataSourceError['code'],
  message: string,
  details?: unknown,
): { isOk: false; error: DataSourceError } {
  return {
    isOk: false,
    error: details === undefined ? { code, message } : { code, message, details },
  };
}
