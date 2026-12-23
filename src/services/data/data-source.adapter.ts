import type { IAppError, Result } from '@api/model/metadata/general/result.ts';
import type { EntityRow } from '@api/model/metadata/general/entity-row.ts';
import type { Filter } from './rsql-filter.ts';

export type DataSourceError = IAppError<
  'not_found' | 'conflict' | 'invalid_query' | 'invalid_data' | 'unknown_type' | 'storage_error'
>;

/** New values by field name. Fields that are not mentioned stay as they are. */
export type EntityChanges = Readonly<Record<string, unknown>>;

/** Checks an entity before it is written. An error stops the write. */
export type EntityCheck = (entity: EntityRow) => Result<void, DataSourceError>;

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
  /**
   * Merges the changes so that simultaneous updates of different fields are all kept. `check` receives the
   * merged row, and no other write may change that row until this one ends.
   */
  update(
    entityType: string,
    id: string,
    changes: EntityChanges,
    check?: EntityCheck,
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
