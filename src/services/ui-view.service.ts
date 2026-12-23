import { inject, injectable } from 'tsyringe';
import { z } from 'zod';

import { UI_VIEW_ENTITY_ATTRIBUTES } from '@api/model/entity/ui-view-entity-attributes.entity.ts';
import { UI_VIEW_ENTITY_ITEM } from '@api/model/entity/ui-view-entity-item.entity.ts';
import { UI_VIEW_ENTITY } from '@api/model/entity/ui-view-entity.entity.ts';
import { UI_VIEW_ITEM_CONTROL } from '@api/model/entity/ui-view-item-control.entity.ts';
import { UI_VIEW_ITEM } from '@api/model/entity/ui-view-item.entity.ts';
import { UI_VIEW } from '@api/model/entity/ui-view.entity.ts';
import {
  describeRuleResults,
  EntityBusinessLogicService,
} from '@api/rules/entity-business-logic.service.ts';
import { describeIssues } from './data/describe-issues.ts';
import { fail as failData } from './data/data-source.adapter.ts';
import { EntitySchemas } from './data/entity-schemas.ts';
import { GenericDataSourceService } from './data/generic-data-source.service.ts';
import { EntityLinkService } from './entity/entity-link.service.ts';
import { MetadataService } from './metadata.service.ts';
import type { IBusinessModelObject } from '@api/model/entity/business-model-object.entity.ts';
import type { IUiViewEntityAttributes } from '@api/model/entity/ui-view-entity-attributes.entity.ts';
import type { IUiViewEntityItem } from '@api/model/entity/ui-view-entity-item.entity.ts';
import type { IUiViewEntity } from '@api/model/entity/ui-view-entity.entity.ts';
import type { IUiViewItem } from '@api/model/entity/ui-view-item.entity.ts';
import type { IUiView } from '@api/model/entity/ui-view.entity.ts';
import type { IViewItemControl } from '@api/model/entity/view-item-control.entity.ts';
import type { IViewItem } from '@api/model/entity/view-item.entity.ts';
import type { BaseEntity } from '@api/model/metadata/model/entity.entity.metadata.ts';
import type { EntityRow } from '@api/model/metadata/general/entity-row.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import type { IAppError, Result } from '@api/model/metadata/general/result.ts';
import type { EventRow } from '@api/rules/entity-business-logic.service.ts';
import type { DataSourceError } from './data/data-source.adapter.ts';
import type { FieldKind } from './data/rsql-filter.ts';
import type { ILoadedObject } from './entity/entity-link.service.ts';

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
  /** Business object that the view shows. */
  object: EntityData<IBusinessModelObject> | undefined;
  items: EntityData<IViewItem>[];
  controls: EntityData<IViewItemControl>[];
  events: EventRow[];
}

type GetFieldKind = (entityType: string, path: readonly string[]) => FieldKind | undefined;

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

/** The page sends every value as text. Text that does not fit stays as it is, so the check reports it. */
function fromText(text: string, kind: FieldKind | undefined): unknown {
  if (kind === undefined || kind === 'string') return text;
  // An empty control removes the value.
  if (text.trim() === '') return undefined;
  if (kind === 'number') return Number.isFinite(Number(text)) ? Number(text) : text;
  if (kind === 'boolean' && (text === 'true' || text === 'false')) return text === 'true';
  return text;
}

function toAttribute(
  name: string,
  row: EntityRow,
  kind: FieldKind | undefined,
): EntityData<IUiViewEntityAttributes> {
  const value = row[name];
  const hasText = ['string', 'number', 'boolean'].includes(typeof value);
  return {
    ...toEntity(UI_VIEW_ENTITY_ATTRIBUTES, { id: name, name }),
    value: hasText ? String(value) : '',
    type: kind === 'number' || kind === 'boolean' ? kind : 'string',
    businessLogic: [],
  };
}

/** Controls of the main entity, or of one linked item. */
function getAttributeNames(
  { items, controls }: IViewDefinition,
  objectItem?: string,
): ReadonlySet<string> {
  const itemIds = new Set(
    items.filter((item) => item.objectItem === objectItem).map((item) => item.id),
  );
  return new Set(
    controls
      .filter((control) => itemIds.has(control.viewItem.id))
      .map((control) => control.attributeName),
  );
}

function toView(
  definition: IViewDefinition,
  loaded: ILoadedObject | undefined,
  getFieldKind: GetFieldKind,
): EntityData<IUiView> {
  const { object } = definition;
  const toItem = (
    row: EntityRow,
    entityType: string,
    objectItem?: string,
  ): EntityData<IUiViewEntityItem> => ({
    ...toEntity(UI_VIEW_ENTITY_ITEM, row),
    uiAttributes: [...getAttributeNames(definition, objectItem)].map((name) =>
      toAttribute(name, row, getFieldKind(entityType, [name])),
    ),
    // Only the main entity can be saved.
    isEditable: objectItem === undefined,
    isInactive: false,
  });

  const entityObject: Record<string, EntityData<IUiViewEntity>> = {};
  if (loaded !== undefined && object !== undefined) {
    entityObject[object.main] = {
      ...toEntity(UI_VIEW_ENTITY, loaded.main),
      uiEntityItems: [toItem(loaded.main, object.main)],
    };
    for (const item of object.items) {
      const rows = loaded.items[item.id];
      if (rows === undefined) continue;
      entityObject[item.id] = {
        ...toEntity(UI_VIEW_ENTITY, item),
        uiEntityItems: rows.map((row) => toItem(row, item.item, item.id)),
      };
    }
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
  private readonly linkService: EntityLinkService;
  private readonly schemas: EntitySchemas;

  constructor(
    @inject(GenericDataSourceService) dataSource: GenericDataSourceService,
    @inject(MetadataService) metadataService: MetadataService,
    @inject(EntityLinkService) linkService: EntityLinkService,
    @inject(EntitySchemas) schemas: EntitySchemas,
  ) {
    this.dataSource = dataSource;
    this.metadataService = metadataService;
    this.linkService = linkService;
    this.schemas = schemas;
  }

  public async getView(
    viewId: string,
    entityId?: string,
  ): Promise<Result<EntityData<IUiView>, ViewError>> {
    const definition = await this.readDefinition(viewId);
    if (!definition.isOk) return definition;
    return entityId === undefined
      ? { isOk: true, data: this.toView(definition.data) }
      : this.readView(definition.data, entityId);
  }

  /** Changes only the given attributes, which must have a control in the view, and checks the rules. */
  public async save(
    viewId: string,
    entityId: string,
    entity: unknown,
  ): Promise<Result<EntityData<IUiView>, ViewError>> {
    const definition = await this.readDefinition(viewId);
    if (!definition.isOk) return definition;
    const { object, events } = definition.data;
    if (object === undefined) return fail('not_found', `View ${viewId} shows no entity`);
    const current = await this.dataSource.get(object.main, entityId);
    if (!current.isOk) return toViewError(current.error);

    const parsed = SavedEntitySchema.safeParse(entity);
    if (!parsed.success) return fail('invalid_data', describeIssues(parsed.error));
    if (parsed.data.id !== entityId) {
      return fail(
        'invalid_data',
        `The body has id ${parsed.data.id}, but the path has ${entityId}`,
      );
    }

    const attributes = parsed.data.uiEntityItems.flatMap((item) => item.uiAttributes);
    const editable = getAttributeNames(definition.data);
    const unknown = attributes.find((attribute) => !editable.has(attribute.id));
    if (unknown !== undefined) {
      return fail('invalid_data', `Attribute ${unknown.id} cannot be changed in view ${viewId}`);
    }

    const changes = Object.fromEntries(
      attributes.map(({ id, value }) => [
        id,
        fromText(value, this.schemas.getFieldKind(object.main, [id])),
      ]),
    );
    const logic = new EntityBusinessLogicService(events);
    const fields = Object.keys(changes);
    const saved = await this.dataSource.update(object.main, entityId, changes, (row) => {
      const broken = [...logic.event(row, 'validate', fields), ...logic.event(row, 'save', fields)];
      return broken.length === 0
        ? { isOk: true, data: undefined }
        : failData('invalid_data', describeRuleResults(broken));
    });
    return saved.isOk ? this.readView(definition.data, entityId) : toViewError(saved.error);
  }

  private toView(definition: IViewDefinition, loaded?: ILoadedObject): EntityData<IUiView> {
    return toView(definition, loaded, (type, path) => this.schemas.getFieldKind(type, path));
  }

  private async readView(
    definition: IViewDefinition,
    entityId: string,
  ): Promise<Result<EntityData<IUiView>, ViewError>> {
    const { id, object, items } = definition;
    if (object === undefined) return fail('not_found', `View ${id} shows no entity`);
    const shown = new Set(items.flatMap((item) => item.objectItem ?? []));
    const loaded = await this.linkService.load(object, entityId, shown);
    return loaded.isOk
      ? { isOk: true, data: this.toView(definition, loaded.data) }
      : toViewError(loaded.error);
  }

  private async readDefinition(viewId: string): Promise<Result<IViewDefinition, ViewError>> {
    const metadata = await this.metadataService.load();
    if (!metadata.isOk) return fail('storage_error', metadata.error.message);
    const { objects, views, viewItems, controls, events } = metadata.data;

    const view = views.find((candidate) => candidate.id === viewId);
    if (view === undefined) return fail('not_found', `View ${viewId} not found`);
    const items = viewItems.filter((item) => item.view.id === viewId);
    const itemIds = new Set(items.map((item) => item.id));
    return {
      isOk: true,
      data: {
        id: view.id,
        name: view.name,
        object: objects.find((object) => object.id === view.object?.id),
        items,
        controls: controls.filter((control) => itemIds.has(control.viewItem.id)),
        events,
      },
    };
  }
}
