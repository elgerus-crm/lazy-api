import { randomUUID } from 'node:crypto';

import type { IBusinessModelObjectLink } from '@api/model/entity/business-model-object-link.entity.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import type { EntityRow } from '@api/model/metadata/general/entity-row.ts';
import type { Result } from '@api/model/metadata/general/result.ts';
import { fail } from '../data/data-source.adapter.ts';
import type { DataSourceError } from '../data/data-source.adapter.ts';
import type { EntitySchemas } from '../data/entity-schemas.ts';
import type { GenericDataSourceService } from '../data/generic-data-source.service.ts';
import { quoteValue } from '../data/rsql-filter.ts';

/** A many-to-many link, whose rows join two entities by their ids. */
export interface IJoin {
  /** Entity type of the rows that join both. */
  entityType: string;
  sourceField: string;
  targetField: string;
  target: string;
}

/** Undefined if users cannot change the link: it is no such link, or its rows need more values. */
export function toJoin(
  link: EntityData<IBusinessModelObjectLink>,
  schemas: EntitySchemas,
): IJoin | undefined {
  const { intermediateEntity, intermediateSourceField, intermediateTargetField } = link;
  if (
    intermediateEntity === undefined ||
    intermediateSourceField === undefined ||
    intermediateTargetField === undefined ||
    link.sourceField !== 'id' ||
    link.targetField !== 'id'
  ) {
    return undefined;
  }
  const known = new Set(['name', intermediateSourceField, intermediateTargetField]);
  return schemas.getMissingFields(intermediateEntity).every((field) => known.has(field))
    ? {
        entityType: intermediateEntity,
        sourceField: intermediateSourceField,
        targetField: intermediateTargetField,
        target: link.target,
      }
    : undefined;
}

function findJoinRows(
  dataSource: GenericDataSourceService,
  { entityType, sourceField, targetField }: IJoin,
  sourceId: string,
  targetId?: string,
): Promise<Result<EntityRow[], DataSourceError>> {
  const filter = `${sourceField}==${quoteValue(sourceId)}`;
  return dataSource.find(entityType, {
    filter: targetId === undefined ? filter : `${filter};${targetField}==${quoteValue(targetId)}`,
  });
}

/** Entities that are not linked yet, sorted by name. */
export async function findLinkCandidates(
  dataSource: GenericDataSourceService,
  join: IJoin,
  sourceId: string,
  { text, limit }: { text: string; limit: number },
): Promise<Result<EntityRow[], DataSourceError>> {
  const joins = await findJoinRows(dataSource, join, sourceId);
  if (!joins.isOk) return joins;
  const linked = joins.data.map((row) => quoteValue(String(row[join.targetField])));
  const conditions = [
    ...(text === '' ? [] : [`name=contains=${quoteValue(text)}`]),
    ...(linked.length === 0 ? [] : [`id=out=(${linked.join(',')})`]),
  ];
  const filter = conditions.length === 0 ? undefined : conditions.join(';');
  return dataSource.find(join.target, { filter, sort: 'name', limit });
}

export async function addLink(
  dataSource: GenericDataSourceService,
  schemas: EntitySchemas,
  join: IJoin,
  source: EntityRow,
  targetId: string,
): Promise<Result<object, DataSourceError>> {
  const { entityType, sourceField, targetField } = join;
  const target = await dataSource.get(join.target, targetId);
  if (!target.isOk) return target;
  const existing = await findJoinRows(dataSource, join, source.id, targetId);
  if (!existing.isOk) return existing;
  if (existing.data.length > 0) {
    return fail('conflict', `${target.data.name} is already linked to ${source.name}`);
  }
  const created = await dataSource.create(entityType, {
    ...(schemas.hasField(entityType, 'createdAt') ? { createdAt: new Date().toISOString() } : {}),
    id: `${entityType}_${randomUUID()}`,
    name: `${source.name} - ${target.data.name}`,
    [sourceField]: source.id,
    [targetField]: targetId,
  });
  return created.isOk ? { isOk: true, data: {} } : created;
}

/** Deletes only the rows between both entities. */
export async function removeLink(
  dataSource: GenericDataSourceService,
  join: IJoin,
  sourceId: string,
  targetId: string,
): Promise<Result<object, DataSourceError>> {
  const rows = await findJoinRows(dataSource, join, sourceId, targetId);
  if (!rows.isOk) return rows;
  if (rows.data.length === 0) return fail('not_found', `${targetId} is not linked to ${sourceId}`);
  for (const { id } of rows.data) {
    const deleted = await dataSource.delete(join.entityType, id);
    if (!deleted.isOk) return deleted;
  }
  return { isOk: true, data: {} };
}
