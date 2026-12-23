import path from 'node:path';

import { inject, injectable } from 'tsyringe';
import { z } from 'zod';

import { ACCOUNT } from '@api/model/entity/account.entity.ts';
import { UI_VIEW_ENTITY_ATTRIBUTES } from '@api/model/entity/ui-view-entity-attributes.entity.ts';
import { UI_VIEW_ENTITY_ITEM } from '@api/model/entity/ui-view-entity-item.entity.ts';
import { UI_VIEW_ENTITY } from '@api/model/entity/ui-view-entity.entity.ts';
import { UI_VIEW_ITEM_CONTROL } from '@api/model/entity/ui-view-item-control.entity.ts';
import { UI_VIEW_ITEM } from '@api/model/entity/ui-view-item.entity.ts';
import { UI_VIEW } from '@api/model/entity/ui-view.entity.ts';
import { DATA_FOLDERS } from './data-folders.ts';
import { readTable, writeTable } from './json-table.ts';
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
import type { IDataFolders } from './data-folders.ts';

export type ViewError = IAppError<'not_found' | 'invalid_data' | 'storage_error'>;

const EntityRowSchema = z.looseObject({ id: z.string(), name: z.string().trim().min(1) });

const SavedEntitySchema = z.object({
  id: z.string(),
  uiEntityItems: z.array(
    z.object({ uiAttributes: z.array(z.object({ id: z.string(), value: z.string() })) }),
  ),
});

type EntityRow = z.infer<typeof EntityRowSchema>;

interface IEntityTable {
  example: string;
  saved: string;
  schema: z.ZodType<EntityRow>;
}

const ENTITY_TABLES = new Map<string, IEntityTable>([
  [
    ACCOUNT,
    {
      example: 'accounts.json',
      saved: 'account.json',
      schema: EntityRowSchema.extend({ email: z.email() }),
    },
  ],
]);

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

/** One line that clients can show, such as `email: Invalid email address`. */
function toMessage(error: z.ZodError): string {
  return error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ');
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

/**
 * Builds views from the metadata tables and saves the entity they show. Reads entities from JSON files
 * until the generic data source replaces it.
 */
@injectable()
export class UiViewService {
  private readonly folders: IDataFolders;
  private readonly metadataService: MetadataService;

  constructor(
    @inject(DATA_FOLDERS) folders: IDataFolders,
    @inject(MetadataService) metadataService: MetadataService,
  ) {
    this.folders = folders;
    this.metadataService = metadataService;
  }

  public async getView(
    viewId: string,
    entityId?: string,
  ): Promise<Result<EntityData<IUiView>, ViewError>> {
    const definition = await this.readDefinition(viewId);
    if (!definition.isOk) return definition;
    if (entityId === undefined) return { isOk: true, data: toView(definition.data, undefined) };

    const rows = await this.readRows(definition.data);
    if (!rows.isOk) return rows;
    const row = rows.data.find((candidate) => candidate.id === entityId);
    if (row === undefined) return fail('not_found', `Entity ${entityId} not found`);
    return { isOk: true, data: toView(definition.data, row) };
  }

  /** Changes only the attributes that have a control in the view. `entity` is checked here. */
  public async save(
    viewId: string,
    entityId: string,
    entity: unknown,
  ): Promise<Result<EntityData<IUiView>, ViewError>> {
    const definition = await this.readDefinition(viewId);
    if (!definition.isOk) return definition;
    const rows = await this.readRows(definition.data);
    if (!rows.isOk) return rows;
    const current = rows.data.find((candidate) => candidate.id === entityId);
    const table = this.findTable(definition.data);
    if (current === undefined || table === undefined) {
      return fail('not_found', `Entity ${entityId} not found`);
    }

    const parsed = SavedEntitySchema.safeParse(entity);
    if (!parsed.success) return fail('invalid_data', toMessage(parsed.error));
    if (parsed.data.id !== entityId) {
      return fail(
        'invalid_data',
        `The body has id ${parsed.data.id}, but the path has ${entityId}`,
      );
    }

    const attributes = parsed.data.uiEntityItems.flatMap((item) => item.uiAttributes);
    const editable = new Set(definition.data.controls.map((control) => control.attributeName));
    const unknown = attributes.find((attribute) => !editable.has(attribute.id));
    if (unknown !== undefined) {
      return fail('invalid_data', `Attribute ${unknown.id} cannot be changed in view ${viewId}`);
    }

    const changes = Object.fromEntries(attributes.map(({ id, value }) => [id, value]));
    const changed = table.schema.safeParse({ ...current, ...changes });
    if (!changed.success) return fail('invalid_data', toMessage(changed.error));

    const written = await writeTable(
      path.join(this.folders.data, table.saved),
      rows.data.map((row) => (row.id === entityId ? changed.data : row)),
    );
    if (!written.isOk) return fail('storage_error', written.error.message);
    return { isOk: true, data: toView(definition.data, changed.data) };
  }

  private findTable(definition: IViewDefinition): IEntityTable | undefined {
    return definition.entityType === undefined
      ? undefined
      : ENTITY_TABLES.get(definition.entityType);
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

  private async readRows(definition: IViewDefinition): Promise<Result<EntityRow[], ViewError>> {
    const table = this.findTable(definition);
    if (table === undefined) return { isOk: true, data: [] };

    const saved = await readTable(path.join(this.folders.data, table.saved), table.schema);
    const rows =
      !saved.isOk && saved.error.code === 'file_not_found'
        ? await readTable(path.join(this.folders.examples, table.example), table.schema)
        : saved;
    return rows.isOk ? rows : fail('storage_error', rows.error.message);
  }
}
