import { inject, injectable } from 'tsyringe';

import type { IBusinessModelObjectLink } from '@api/model/entity/business-model-object-link.entity.ts';
import type { IBusinessModelObject } from '@api/model/entity/business-model-object.entity.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import type { EntityRow } from '@api/model/metadata/general/entity-row.ts';
import type { Result } from '@api/model/metadata/general/result.ts';
import type { EntityMetadata } from '@api/model/metadata/model/entity.metadata.ts';
import type { DataAccess } from '../data/data-access.ts';
import type { DataSourceError } from '../data/data-source.adapter.ts';
import { GenericDataSourceService } from '../data/generic-data-source.service.ts';
import { quoteValue } from '../data/rsql-filter.ts';

export interface ILoadedObject {
  main: EntityRow;
  /** Linked entities by the id of the item in the business object. */
  items: Record<string, EntityRow[]>;
  /** Number of all matches by the same id; `items` has at most `LINKED_LIMIT` of them. */
  totals: Record<string, number>;
}

/** WHY: one record with thousands of links must not slow down its page. */
export const LINKED_LIMIT = 50;

export interface IPage {
  offset?: number;
  limit?: number;
}

export interface ILinkedRows {
  rows: EntityRow[];
  total: number;
}

export interface IControlAddress {
  viewId: string;
  viewItemId: string;
  controlId: string;
}

export interface IFieldReference {
  entityType: string;
  field: string;
}

/** Returns undefined without keys. WHY: an empty list is not valid RSQL, and nothing could match it. */
function toKeyFilter(field: string, keys: readonly unknown[], filter?: string): string | undefined {
  const values = new Set(
    keys.flat().filter((key) => typeof key === 'string' || typeof key === 'number'),
  );
  if (values.size === 0) return undefined;
  const condition = `${field}=in=(${[...values].map((value) => quoteValue(String(value))).join(',')})`;
  return filter === undefined ? condition : `(${filter});${condition}`;
}

/** Follows the links of business objects, and finds the field behind a control. */
@injectable()
export class EntityLinkService {
  private readonly dataSource: GenericDataSourceService;

  constructor(@inject(GenericDataSourceService) dataSource: GenericDataSourceService) {
    this.dataSource = dataSource;
  }

  /** Loads the main entity and its linked entities. `itemIds` limits which links are followed. */
  async load(
    object: EntityData<IBusinessModelObject>,
    id: string,
    access: DataAccess,
    itemIds?: ReadonlySet<string>,
  ): Promise<Result<ILoadedObject, DataSourceError>> {
    const dataSource = this.dataSource.withAccess(access);
    const main = await dataSource.get(object.main, id);
    if (!main.isOk) return main;

    const items: Record<string, EntityRow[]> = {};
    const totals: Record<string, number> = {};
    for (const item of object.items) {
      if (itemIds !== undefined && !itemIds.has(item.id)) continue;
      const linked = await this.findLinked(dataSource, item.link, main.data, {});
      if (!linked.isOk) return linked;
      items[item.id] = linked.data.rows;
      totals[item.id] = linked.data.total;
    }
    return { isOk: true, data: { main: main.data, items, totals } };
  }

  /** One page of the entities that a link leads to. */
  async loadLinked(
    link: EntityData<IBusinessModelObjectLink>,
    source: EntityRow,
    access: DataAccess,
    page: IPage,
  ): Promise<Result<ILinkedRows, DataSourceError>> {
    return this.findLinked(this.dataSource.withAccess(access), link, source, page);
  }

  /** Returns undefined if the control is not in the view, or the view shows no entity. */
  resolveField(
    { objects, views, viewItems, controls }: EntityMetadata,
    { viewId, viewItemId, controlId }: IControlAddress,
  ): IFieldReference | undefined {
    const control = controls.find(
      ({ id, viewItem }) => id === controlId && viewItem.id === viewItemId,
    );
    const viewItem = viewItems.find(({ id, view }) => id === viewItemId && view.id === viewId);
    const view = views.find(({ id }) => id === viewId);
    const object = objects.find(({ id }) => id === view?.object?.id);
    if (control === undefined || viewItem === undefined || object === undefined) return undefined;

    const entityType =
      viewItem.objectItem === undefined
        ? object.main
        : object.items.find(({ id }) => id === viewItem.objectItem)?.item;
    return entityType === undefined ? undefined : { entityType, field: control.attributeName };
  }

  private async findLinked(
    dataSource: GenericDataSourceService,
    link: EntityData<IBusinessModelObjectLink>,
    source: EntityRow,
    { offset, limit = LINKED_LIMIT }: IPage,
  ): Promise<Result<ILinkedRows, DataSourceError>> {
    const { intermediateEntity, intermediateSourceField, intermediateTargetField } = link;
    let keys = [source[link.sourceField]];
    // MetadataService rejects links that have only some of these fields.
    if (
      intermediateEntity !== undefined &&
      intermediateSourceField !== undefined &&
      intermediateTargetField !== undefined
    ) {
      const filter = toKeyFilter(intermediateSourceField, keys);
      if (filter === undefined) return { isOk: true, data: { rows: [], total: 0 } };
      const joins = await dataSource.find(intermediateEntity, { filter });
      if (!joins.isOk) return joins;
      keys = joins.data.map((join) => join[intermediateTargetField]);
    }
    const filter = toKeyFilter(link.targetField, keys, link.filter);
    if (filter === undefined) return { isOk: true, data: { rows: [], total: 0 } };
    const rows = await dataSource.find(link.target, { filter, offset, limit });
    if (!rows.isOk) return rows;
    const total = await dataSource.count(link.target, { filter });
    return total.isOk ? { isOk: true, data: { rows: rows.data, total: total.data } } : total;
  }
}
