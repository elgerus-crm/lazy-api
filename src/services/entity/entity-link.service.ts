import { inject, injectable } from 'tsyringe';

import type { IBusinessModelObjectLink } from '@api/model/entity/business-model-object-link.entity.ts';
import type { IBusinessModelObject } from '@api/model/entity/business-model-object.entity.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import type { EntityRow } from '@api/model/metadata/general/entity-row.ts';
import type { Result } from '@api/model/metadata/general/result.ts';
import type { EntityMetadata } from '@api/model/metadata/model/entity.metadata.ts';
import type { DataSourceError } from '../data/data-source.adapter.ts';
import { GenericDataSourceService } from '../data/generic-data-source.service.ts';
import { quoteValue } from '../data/rsql-filter.ts';

export interface ILoadedObject {
  main: EntityRow;
  /** Linked entities by the id of the item in the business object. */
  items: Record<string, EntityRow[]>;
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

type RowsResult = Result<EntityRow[], DataSourceError>;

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
    itemIds?: ReadonlySet<string>,
  ): Promise<Result<ILoadedObject, DataSourceError>> {
    const main = await this.dataSource.get(object.main, id);
    if (!main.isOk) return main;

    const items: Record<string, EntityRow[]> = {};
    for (const item of object.items) {
      if (itemIds !== undefined && !itemIds.has(item.id)) continue;
      const rows = await this.findLinked(item.link, main.data);
      if (!rows.isOk) return rows;
      items[item.id] = rows.data;
    }
    return { isOk: true, data: { main: main.data, items } };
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
    link: EntityData<IBusinessModelObjectLink>,
    source: EntityRow,
  ): Promise<RowsResult> {
    const { intermediateEntity, intermediateSourceField, intermediateTargetField } = link;
    let keys = [source[link.sourceField]];
    // MetadataService rejects links that have only some of these fields.
    if (
      intermediateEntity !== undefined &&
      intermediateSourceField !== undefined &&
      intermediateTargetField !== undefined
    ) {
      const joins = await this.findByKeys(intermediateEntity, intermediateSourceField, keys);
      if (!joins.isOk) return joins;
      keys = joins.data.map((join) => join[intermediateTargetField]);
    }
    return this.findByKeys(link.target, link.targetField, keys, link.filter);
  }

  private async findByKeys(
    entityType: string,
    field: string,
    keys: readonly unknown[],
    filter?: string,
  ): Promise<RowsResult> {
    const values = new Set(
      keys.flat().filter((key) => typeof key === 'string' || typeof key === 'number'),
    );
    // An empty list is not valid RSQL, and nothing could match it.
    if (values.size === 0) return { isOk: true, data: [] };
    const condition = `${field}=in=(${[...values].map((value) => quoteValue(String(value))).join(',')})`;
    return this.dataSource.find(entityType, {
      filter: filter === undefined ? condition : `(${filter});${condition}`,
    });
  }
}
