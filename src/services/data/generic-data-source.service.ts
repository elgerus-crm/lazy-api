import { inject, injectable } from 'tsyringe';

import type { EntityRow } from '@api/model/metadata/general/entity-row.ts';
import { describeProblems } from '@api/model/metadata/general/problem.ts';
import type { Result } from '@api/model/metadata/general/result.ts';
import type { BaseEntity } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { getOwner, limitToOwners, OWNER_FIELD } from './data-access.ts';
import type { DataAccess } from './data-access.ts';
import {
  DATA_SOURCE_ADAPTER,
  DELETED_FIELD,
  fail,
  failWithProblems,
} from './data-source.adapter.ts';
import { EntitySchemas } from './entity-schemas.ts';
import { parseFilter, quoteValue } from './rsql-filter.ts';
import type { Filter } from './rsql-filter.ts';
import type {
  DataSourceError,
  EntityChanges,
  EntityCheck,
  IDataSourceAdapter,
  INeighbours,
  IParsedQuery,
  ISort,
} from './data-source.adapter.ts';

export interface IQuery {
  /** RSQL, as described for `/records` in `openapi.yaml`. */
  filter?: string;
  /** Field that sets the order, with `-` in front for the reverse order. */
  sort?: string;
  /** Fields that the filter and the order may use; all fields if left out. */
  fields?: ReadonlySet<string>;
  offset?: number;
  limit?: number;
}

export interface IRowName {
  id: string;
  name: string;
  isDeleted: boolean;
}

const FIXED_FIELDS = ['id', 'entityType', OWNER_FIELD];

/**
 * Reads and writes every entity. It checks types, filters and data against `openapi.yaml`, and leaves
 * the storage to an adapter. Callers name the type `T` that belongs to the entity type.
 *
 * Business records need `withAccess` first. WHY: a request that forgets to limit the records then fails,
 * instead of showing those of other organizations.
 */
@injectable()
export class GenericDataSourceService {
  private readonly adapter: IDataSourceAdapter;
  private readonly schemas: EntitySchemas;
  private access?: DataAccess;

  constructor(
    @inject(DATA_SOURCE_ADAPTER) adapter: IDataSourceAdapter,
    @inject(EntitySchemas) schemas: EntitySchemas,
  ) {
    this.adapter = adapter;
    this.schemas = schemas;
  }

  /** The same data, limited to the business records that someone can reach. */
  withAccess(access: DataAccess): GenericDataSourceService {
    const limited = new GenericDataSourceService(this.adapter, this.schemas);
    limited.access = access;
    return limited;
  }

  async find<T extends BaseEntity = EntityRow>(
    entityType: string,
    query: IQuery = {},
  ): Promise<Result<T[], DataSourceError>> {
    if (!this.schemas.has(entityType)) return this.unknownType(entityType);
    const parsedQuery = await this.parseQuery(entityType, query);
    if (!parsedQuery.isOk) return parsedQuery;
    const rows = await this.adapter.find(entityType, parsedQuery.data);
    if (!rows.isOk) return rows;

    const entities: T[] = [];
    for (const row of rows.data) {
      const entity = this.checkStored<T>(entityType, row);
      if (!entity.isOk) return entity;
      entities.push(entity.data);
    }
    return { isOk: true, data: entities };
  }

  /** The names of the given rows. A name can also belong to a deleted row, to which others still refer. */
  async findNames(
    entityType: string,
    ids: readonly string[],
  ): Promise<Result<IRowName[], DataSourceError>> {
    if (ids.length === 0) return { isOk: true, data: [] };
    const query = await this.parseQuery(entityType, {
      filter: `id=in=(${ids.map(quoteValue).join(',')})`,
    });
    if (!query.isOk) return query;
    const rows = await this.adapter.find(entityType, { ...query.data, includesDeleted: true });
    if (!rows.isOk) return rows;
    const names = rows.data.map(({ id, name, [DELETED_FIELD]: deletedAt }) => ({
      id,
      name,
      isDeleted: deletedAt !== undefined,
    }));
    return { isOk: true, data: names };
  }

  /** Counts all matches of the filter. */
  async count(
    entityType: string,
    { filter, fields }: IQuery = {},
  ): Promise<Result<number, DataSourceError>> {
    if (!this.schemas.has(entityType)) return this.unknownType(entityType);
    const query = await this.parseQuery(entityType, { filter, fields });
    return query.isOk ? this.adapter.count(entityType, query.data) : query;
  }

  /** The records before and after one, in a list with the same filter and order. */
  async findNeighbours(
    entityType: string,
    id: string,
    { filter, sort, fields }: IQuery,
  ): Promise<Result<INeighbours, DataSourceError>> {
    if (!this.schemas.has(entityType)) return this.unknownType(entityType);
    const query = await this.parseQuery(entityType, { filter, sort, fields });
    return query.isOk ? this.adapter.findNeighbours(entityType, id, query.data) : query;
  }

  async get<T extends BaseEntity = EntityRow>(
    entityType: string,
    id: string,
  ): Promise<Result<T, DataSourceError>> {
    if (!this.schemas.has(entityType)) return this.unknownType(entityType);
    const access = this.getAccess(entityType);
    const row = await this.adapter.get(entityType, id);
    if (!row.isOk) return row;
    return this.isVisible(access, row.data)
      ? this.checkStored(entityType, row.data)
      : this.notFound(entityType, id);
  }

  /** Returns `conflict` if the id exists. */
  async create<T extends BaseEntity = EntityRow>(
    entityType: string,
    entity: unknown,
  ): Promise<Result<T, DataSourceError>> {
    const access = this.getAccess(entityType);
    if (access !== 'all' && !access.visible.has(access.own)) {
      return fail('invalid_data', 'You need an organization to create a record');
    }
    const row = this.checkNew(entityType, entity);
    if (!row.isOk) return row;
    const owned = access === 'all' ? row.data : { ...row.data, [OWNER_FIELD]: access.own };
    const created = await this.adapter.create(entityType, owned);
    return created.isOk ? this.checkStored(entityType, created.data) : created;
  }

  /**
   * Changes only the given fields, so it does not undo simultaneous changes of other fields. `check` can
   * stop the update; it receives the entity with the changes, and nobody else can change it meanwhile.
   */
  async update<T extends BaseEntity = EntityRow>(
    entityType: string,
    id: string,
    changes: EntityChanges,
    check?: EntityCheck,
  ): Promise<Result<T, DataSourceError>> {
    if (!this.schemas.has(entityType)) return this.unknownType(entityType);
    const access = this.getAccess(entityType);
    const checked: Record<string, unknown> = {};
    for (const [field, value] of Object.entries(changes)) {
      if (FIXED_FIELDS.includes(field))
        return failWithProblems([{ field, message: 'cannot be changed' }]);
      const result = this.schemas.parseField(entityType, field, value);
      if (!result.isOk) return failWithProblems(result.error);
      checked[field] = result.data;
    }
    const updated = await this.adapter.update(entityType, id, checked, (row) => {
      if (!this.isVisible(access, row)) return this.notFound(entityType, id);
      const entity = this.checkStored<EntityRow>(entityType, row);
      if (!entity.isOk) return entity;
      return check?.(entity.data) ?? { isOk: true, data: undefined };
    });
    return updated.isOk ? this.checkStored(entityType, updated.data) : updated;
  }

  /** Hides the entity from now on. Its row stays in the storage. */
  async delete(entityType: string, id: string): Promise<Result<void, DataSourceError>> {
    if (!this.schemas.has(entityType)) return this.unknownType(entityType);
    const access = this.getAccess(entityType);
    return this.adapter.delete(entityType, id, (row) =>
      this.isVisible(access, row) ? { isOk: true, data: undefined } : this.notFound(entityType, id),
    );
  }

  /** Creates the entity, or replaces it completely if the id exists. Not for the requests of users. */
  async upsert<T extends BaseEntity = EntityRow>(
    entityType: string,
    entity: unknown,
  ): Promise<Result<T, DataSourceError>> {
    const access = this.getAccess(entityType);
    if (access !== 'all') throw new Error(`Only the server itself can replace a ${entityType}`);
    const row = this.checkNew(entityType, entity);
    if (!row.isOk) return row;
    const saved = await this.adapter.upsert(entityType, row.data);
    return saved.isOk ? this.checkStored(entityType, saved.data) : saved;
  }

  /** System tables belong to no organization; the role decides who reaches them. */
  private getAccess(entityType: string): DataAccess {
    if (!this.schemas.has(entityType) || this.schemas.isSystem(entityType)) return 'all';
    if (this.access === undefined) throw new Error(`${entityType} needs withAccess`);
    return this.access;
  }

  private isVisible(access: DataAccess, row: EntityRow): boolean {
    return access === 'all' || access.visible.has(getOwner(row));
  }

  private notFound(entityType: string, id: string): { isOk: false; error: DataSourceError } {
    return fail('not_found', `${entityType} ${id} not found`);
  }

  private unknownType(entityType: string): { isOk: false; error: DataSourceError } {
    return fail('unknown_type', `Unknown entity type ${entityType}`);
  }

  private checkNew(entityType: string, entity: unknown): Result<EntityRow, DataSourceError> {
    if (!this.schemas.has(entityType)) return this.unknownType(entityType);
    const row = this.schemas.parse(entityType, entity);
    return row.isOk ? row : failWithProblems(row.error);
  }

  /** WHY: people edit the JSON files by hand, so stored rows can be wrong too. */
  private checkStored<T extends BaseEntity>(
    entityType: string,
    row: EntityRow,
  ): Result<T, DataSourceError> {
    const entity = this.schemas.parse(entityType, row);
    return entity.isOk
      ? { isOk: true, data: entity.data as BaseEntity as T }
      : fail(
          'storage_error',
          `Stored ${entityType} ${row.id} is invalid: ${describeProblems(entity.error)}`,
        );
  }

  private async parseQuery(
    entityType: string,
    query: IQuery,
  ): Promise<Result<IParsedQuery, DataSourceError>> {
    const { offset, limit } = query;
    if (offset !== undefined && !(Number.isInteger(offset) && offset >= 0)) {
      return fail('invalid_query', 'offset must be 0 or more');
    }
    if (limit !== undefined && !(Number.isInteger(limit) && limit >= 1)) {
      return fail('invalid_query', 'limit must be 1 or more');
    }
    const sort = this.parseSort(entityType, query);
    if (!sort.isOk) return sort;
    const filter = await this.parseFilter(entityType, query);
    if (!filter.isOk) return filter;
    const access = this.getAccess(entityType);
    const limited = access === 'all' ? filter.data : limitToOwners(access.visible, filter.data);
    return { isOk: true, data: { offset, limit, sort: sort.data, filter: limited } };
  }

  private parseSort(
    entityType: string,
    { sort, fields }: IQuery,
  ): Result<ISort | undefined, DataSourceError> {
    if (sort === undefined) return { isOk: true, data: undefined };
    const isDescending = sort.startsWith('-');
    const field = isDescending ? sort.slice(1) : sort;
    return fields?.has(field) !== false && this.schemas.isSortable(entityType, field)
      ? { isOk: true, data: { field, isDescending } }
      : fail('invalid_query', `Cannot sort by ${field}`);
  }

  private async parseFilter(
    entityType: string,
    { filter, fields }: IQuery,
  ): Promise<Result<Filter | undefined, DataSourceError>> {
    if (filter === undefined) return { isOk: true, data: undefined };
    const parsed = parseFilter(filter, (path) =>
      fields === undefined || fields.has(path[0] ?? '')
        ? (this.schemas.getFieldKind(entityType, path) ??
          this.schemas.getFieldKind(entityType, this.toNamePath(entityType, path)))
        : undefined,
    );
    return parsed.isOk
      ? this.searchNames(entityType, parsed.data)
      : fail('invalid_query', parsed.error);
  }

  /** A nested value such as `{ id, name }` is searched by its name. */
  private toNamePath(entityType: string, path: string[]): string[] {
    const [field = '', ...others] = path;
    return (others.length === 0 && this.schemas.getNamePath(entityType, field)) || path;
  }

  /** Users search a reference by the name that they see, and not by the id that is stored. */
  private async searchNames(
    entityType: string,
    filter: Filter,
  ): Promise<Result<Filter, DataSourceError>> {
    if (filter.type === 'missing') return { isOk: true, data: filter };
    if (filter.type !== 'condition') {
      const left = await this.searchNames(entityType, filter.left);
      if (!left.isOk) return left;
      const right = await this.searchNames(entityType, filter.right);
      return right.isOk
        ? { isOk: true, data: { ...filter, left: left.data, right: right.data } }
        : right;
    }
    const path = this.toNamePath(entityType, filter.path);
    if (path !== filter.path) return { isOk: true, data: { ...filter, path } };
    if (filter.operator !== '=contains=' || filter.path.length > 1) {
      return { isOk: true, data: filter };
    }
    const target = this.schemas.getOfferedReference(entityType, filter.path[0] ?? '');
    if (target === undefined) return { isOk: true, data: filter };
    const [text = ''] = filter.values;
    const rows = await this.find(target, { filter: `name=contains=${quoteValue(String(text))}` });
    if (!rows.isOk) return rows;
    const values = rows.data.map(({ id }) => id);
    return { isOk: true, data: { ...filter, operator: '=in=', values } };
  }
}
