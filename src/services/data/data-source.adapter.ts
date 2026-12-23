import { describeProblems } from '@api/model/metadata/general/problem.ts';
import type { IProblem } from '@api/model/metadata/general/problem.ts';
import type { IAppError, Result } from '@api/model/metadata/general/result.ts';
import type { EntityRow } from '@api/model/metadata/general/entity-row.ts';
import type { Filter } from './rsql-filter.ts';

export type DataSourceError = IAppError<
  'not_found' | 'conflict' | 'invalid_query' | 'invalid_data' | 'unknown_type' | 'storage_error'
> & {
  /** Each problem in the data, if the code is `invalid_data`. */
  problems?: readonly IProblem[];
};

/** New values by field name. Fields that are not mentioned stay as they are. */
export type EntityChanges = Readonly<Record<string, unknown>>;

/** Checks an entity before it is written. An error stops the write. */
export type EntityCheck = (entity: EntityRow) => Result<void, DataSourceError>;

/** Order of the rows. Rows without a value come first, and `id` decides between equal ones. */
export interface ISort {
  field: string;
  isDescending: boolean;
}

/** Ids of the rows next to another one. */
export interface INeighbours {
  previousId?: string;
  nextId?: string;
}

export interface IParsedQuery {
  filter?: Filter;
  /** WHY optional: without it, the order is up to the adapter, but it must stay the same. */
  sort?: ISort;
  /** Whether deleted rows are found too. They have a `deletedAt`. */
  includesDeleted?: boolean;
  offset?: number;
  limit?: number;
}

/**
 * Storage of all entities. `GenericDataSourceService` checks types, filters and data before it calls an
 * adapter. Deleted rows stay in the storage, but every method treats them as missing. `testing/data-source.contract.ts` describes how every adapter must behave.
 */
export interface IDataSourceAdapter {
  find(entityType: string, query: IParsedQuery): Promise<Result<EntityRow[], DataSourceError>>;
  /** Counts the matches; it ignores offset and limit. */
  count(entityType: string, query: IParsedQuery): Promise<Result<number, DataSourceError>>;
  /**
   * The rows before and after a row, among those that `find` returns for the filter and the order. None if
   * the row is not one of them.
   */
  findNeighbours(
    entityType: string,
    id: string,
    query: Pick<IParsedQuery, 'filter' | 'sort'>,
  ): Promise<Result<INeighbours, DataSourceError>>;
  get(entityType: string, id: string): Promise<Result<EntityRow, DataSourceError>>;
  /** Returns `conflict` if the id exists. The id of a deleted row can be used again. */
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
  /** Marks the row as deleted. `check` receives the row and works as in `update`. */
  delete(
    entityType: string,
    id: string,
    check?: EntityCheck,
  ): Promise<Result<void, DataSourceError>>;
}

/** Name of the field with the time when a row was deleted. */
export const DELETED_FIELD = 'deletedAt';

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

export function failWithProblems(problems: readonly IProblem[]): {
  isOk: false;
  error: DataSourceError;
} {
  const error = { code: 'invalid_data', message: describeProblems(problems), problems } as const;
  return { isOk: false, error };
}
