import { inject, injectable } from 'tsyringe';
import { z } from 'zod';

import { UI_VIEW_ENTITY_ATTRIBUTES } from '@api/model/entity/ui-view-entity-attributes.entity.ts';
import { UI_VIEW_ENTITY_ITEM } from '@api/model/entity/ui-view-entity-item.entity.ts';
import { UI_VIEW_ENTITY } from '@api/model/entity/ui-view-entity.entity.ts';
import { UI_VIEW_ITEM_CONTROL } from '@api/model/entity/ui-view-item-control.entity.ts';
import { UI_VIEW_ITEM } from '@api/model/entity/ui-view-item.entity.ts';
import { UI_VIEW } from '@api/model/entity/ui-view.entity.ts';
import { describeIssues } from './data/describe-issues.ts';
import { GenericDataSourceService } from './data/generic-data-source.service.ts';
import { MetadataService } from './metadata.service.ts';
import type { IUiViewEntityAttributes } from '@api/model/entity/ui-view-entity-attributes.entity.ts';
import type { IUiViewEntity } from '@api/model/entity/ui-view-entity.entity.ts';
import type { IUiViewItem } from '@api/model/entity/ui-view-item.entity.ts';
import type { IUiView } from '@api/model/entity/ui-view.entity.ts';
import type { IViewItemControl } from '@api/model/entity/view-item-control.entity.ts';
import type { IViewItem } from '@api/model/entity/view-item.entity.ts';
import type { BaseEntity } from '@api/model/metadata/model/entity.entity.metadata.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import type { IAppError, Result } from '@api/model/metadata/general/result.ts';
import type { DataSourceError, EntityRow } from './data/data-source.adapter.ts';

export type ViewError = IAppError<'not_found' | 'invalid_data' | 'storage_error'>;

const SavedEntitySchema = z.object({
  id: z.string(),
  uiEntityItems: z.array(
    z.object({ uiAttributes: z.array(z.object({ id: z.string(), value: z.string() })) }),
  ),
});

interface IViewDefinition {
  id: string;
  name: string;
  /** Type of the entity that the view shows. */
  entityType: string | undefined;
  items: EntityData<IViewItem>[];
  controls: EntityData<IViewItemControl>[];
}

function fail(code: ViewError['code'], message: string): { isOk: false; error: ViewError } {
  return { isOk: false, error: { code, message } };
}

/** Unknown types and broken files are mistakes of the server, not of the client. */
function toViewError({ code, message }: DataSourceError): { isOk: false; error: ViewError } {
  return fail(code === 'not_found' || code === 'invalid_data' ? code : 'storage_error', message);
}

function toEntity(
  entityType: string,
  { id, name }: BaseEntity,
): BaseEntity & { entityType: string; attributes: object } {
  return { id, name, entityType, attributes: {} };
}

function toViewItems(definition: IViewDefinition): Record<string, EntityData<IUiViewItem>> {
  return Object.fromEntries(
    definition.items.map((item) => {
      const controls = definition.controls
        .filter((control) => control.viewItem.id === item.id)
        .map(({ id, name, attributeName, controlType, label, requiredLevel }) => ({
          ...toEntity(UI_VIEW_ITEM_CONTROL, { id, name }),
          label: label ?? attributeName,
          attributeName,
          controlType,
          ...(requiredLevel === undefined ? {} : { requiredLevel }),
        }));
      return [
        item.id,
        {
          ...toEntity(UI_VIEW_ITEM, item),
          controls: Object.fromEntries(controls.map((control) => [control.id, control])),
          viewItemMode: 'ENABLED',
        },
      ];
    }),
  );
}

function toAttribute(name: string, row: EntityRow): EntityData<IUiViewEntityAttributes> {
  const value = row[name];
  return {
    ...toEntity(UI_VIEW_ENTITY_ATTRIBUTES, { id: name, name }),
    value: typeof value === 'string' ? value : '',
    type: 'string',
    businessLogic: [],
  };
}

function toView(definition: IViewDefinition, row: EntityRow | undefined): EntityData<IUiView> {
  const entityObject: Record<string, EntityData<IUiViewEntity>> = {};
  if (row !== undefined && definition.entityType !== undefined) {
    const attributeNames = new Set(definition.controls.map((control) => control.attributeName));
    entityObject[definition.entityType] = {
      ...toEntity(UI_VIEW_ENTITY, row),
      uiEntityItems: [
        {
          ...toEntity(UI_VIEW_ENTITY_ITEM, row),
          uiAttributes: [...attributeNames].map((name) => toAttribute(name, row)),
          isEditable: true,
          isInactive: false,
        },
      ],
    };
  }
  return {
    ...toEntity(UI_VIEW, definition),
    viewItems: toViewItems(definition),
    entityObject,
    loading: false,
  };
}

/** Builds views from the metadata tables and saves the entity they show. */
@injectable()
export class UiViewService {
  private readonly dataSource: GenericDataSourceService;
  private readonly metadataService: MetadataService;

  constructor(
    @inject(GenericDataSourceService) dataSource: GenericDataSourceService,
    @inject(MetadataService) metadataService: MetadataService,
  ) {
    this.dataSource = dataSource;
    this.metadataService = metadataService;
  }

  public async getView(
    viewId: string,
    entityId?: string,
  ): Promise<Result<EntityData<IUiView>, ViewError>> {
    const definition = await this.readDefinition(viewId);
    if (!definition.isOk) return definition;
    if (entityId === undefined) return { isOk: true, data: toView(definition.data, undefined) };

    const row = await this.readEntity(definition.data, entityId);
    return row.isOk ? { isOk: true, data: toView(definition.data, row.data) } : row;
  }

  /** Changes only the given attributes, which must have a control in the view. */
  public async save(
    viewId: string,
    entityId: string,
    entity: unknown,
  ): Promise<Result<EntityData<IUiView>, ViewError>> {
    const definition = await this.readDefinition(viewId);
    if (!definition.isOk) return definition;
    const { entityType, controls } = definition.data;
    const current = await this.readEntity(definition.data, entityId);
    if (!current.isOk) return current;
    if (entityType === undefined) return fail('not_found', `View ${viewId} shows no entity`);

    const parsed = SavedEntitySchema.safeParse(entity);
    if (!parsed.success) return fail('invalid_data', describeIssues(parsed.error));
    if (parsed.data.id !== entityId) {
      return fail(
        'invalid_data',
        `The body has id ${parsed.data.id}, but the path has ${entityId}`,
      );
    }

    const attributes = parsed.data.uiEntityItems.flatMap((item) => item.uiAttributes);
    const editable = new Set(controls.map((control) => control.attributeName));
    const unknown = attributes.find((attribute) => !editable.has(attribute.id));
    if (unknown !== undefined) {
      return fail('invalid_data', `Attribute ${unknown.id} cannot be changed in view ${viewId}`);
    }

    const changes = Object.fromEntries(attributes.map(({ id, value }) => [id, value]));
    const saved = await this.dataSource.update(entityType, entityId, changes);
    return saved.isOk
      ? { isOk: true, data: toView(definition.data, saved.data) }
      : toViewError(saved.error);
  }

  private async readEntity(
    { id, entityType }: IViewDefinition,
    entityId: string,
  ): Promise<Result<EntityRow, ViewError>> {
    if (entityType === undefined) return fail('not_found', `View ${id} shows no entity`);
    const row = await this.dataSource.get(entityType, entityId);
    return row.isOk ? row : toViewError(row.error);
  }

  private async readDefinition(viewId: string): Promise<Result<IViewDefinition, ViewError>> {
    const metadata = await this.metadataService.load();
    if (!metadata.isOk) return fail('storage_error', metadata.error.message);
    const { objects, views, viewItems, controls } = metadata.data;

    const view = views.find((candidate) => candidate.id === viewId);
    if (view === undefined) return fail('not_found', `View ${viewId} not found`);
    const items = viewItems.filter((item) => item.view.id === viewId);
    const itemIds = new Set(items.map((item) => item.id));
    return {
      isOk: true,
      data: {
        id: view.id,
        name: view.name,
        entityType: objects.find((object) => object.id === view.object?.id)?.main,
        items,
        controls: controls.filter((control) => itemIds.has(control.viewItem.id)),
      },
    };
  }
}
