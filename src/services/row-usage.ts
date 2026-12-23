import type { Result } from '@api/model/metadata/general/result.ts';
import { ORGANIZATION } from '@api/model/entity/organization.entity.ts';
import { OWNER_FIELD } from './data/data-access.ts';
import type { DataSourceError } from './data/data-source.adapter.ts';
import type { EntitySchemas } from './data/entity-schemas.ts';
import type { GenericDataSourceService } from './data/generic-data-source.service.ts';
import { quoteValue } from './data/rsql-filter.ts';

/** The tables of one data model. */
export interface IModelTables {
  dataSource: GenericDataSourceService;
  schemas: EntitySchemas;
}

/** Returns the name of a table with rows that need the given one, or undefined if there is none. */
export type FindUse = (
  entityType: string,
  id: string,
) => Promise<Result<string | undefined, DataSourceError>>;

export const FIND_USE = Symbol('FIND_USE');

/** Searches all data models, because the records of each one belong to the same organizations. */
export async function findUse(
  models: readonly IModelTables[],
  target: string,
  id: string,
): Promise<Result<string | undefined, DataSourceError>> {
  for (const { dataSource, schemas } of models) {
    const everything = dataSource.withAccess('all');
    for (const entityType of schemas.list()) {
      const fields = schemas
        .getReferences(entityType)
        .flatMap(([field, other]) => (other === target ? [field] : []));
      if (target === ORGANIZATION && schemas.hasField(entityType, OWNER_FIELD)) {
        fields.push(OWNER_FIELD);
      }
      if (fields.length === 0) continue;
      const filter = fields.map((field) => `${field}==${quoteValue(id)}`).join(',');
      const count = await everything.count(entityType, { filter });
      if (!count.isOk) return count;
      if (count.data > 0) return { isOk: true, data: entityType };
    }
  }
  return { isOk: true, data: undefined };
}
