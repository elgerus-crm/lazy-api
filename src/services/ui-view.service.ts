import path from 'node:path';

import { inject, injectable } from 'tsyringe';
import { z } from 'zod';

import { BUSINESS_COMPONENT } from '@api/model/metadata/constants/entity.names.ts';
import { readTable, writeTable } from './json-table.ts';
import type { IUiViewEntityAttributes } from '@api/model/entity/ui-view-entity-attributes.entity.ts';
import type { IUiViewEntity } from '@api/model/entity/ui-view-entity.entity.ts';
import type { IUiViewItem } from '@api/model/entity/ui-view-item.entity.ts';
import type { IUiView } from '@api/model/entity/ui-view.entity.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import type { IAppError, Result } from '@api/model/metadata/general/result.ts';

/** Folders of the JSON tables. Examples are never changed; saved rows go to `data`. */
export interface IDataFolders {
  examples: string;
  data: string;
}

export const DATA_FOLDERS = Symbol('DATA_FOLDERS');

export type ViewError = IAppError<'not_found' | 'invalid_data' | 'storage_error'>;

const ReferenceSchema = z.object({ id: z.string(), name: z.string() });

const ViewRowSchema = ReferenceSchema.extend({ object: z.string().optional() });

const ViewItemRowSchema = ReferenceSchema.extend({ view: ReferenceSchema });

const ControlRowSchema = z.object({
  viewItem: ReferenceSchema,
  attributeName: z.string(),
  controlName: z.string(),
  label: z.string().optional(),
  requiredLevel: z.enum(['REQUIRED', 'RECOMMENDED']).optional(),
});

const EntityRowSchema = z.looseObject({ id: z.string(), name: z.string().trim().min(1) });

const SavedEntitySchema = z.object({
  id: z.string(),
  uiEntityItems: z.array(
    z.object({ uiAttributes: z.array(z.object({ id: z.string(), value: z.string() })) }),
  ),
});

type EntityRow = z.infer<typeof EntityRowSchema>;
type ControlRow = z.infer<typeof ControlRowSchema>;

interface IEntityTable {
  example: string;
  saved: string;
  schema: z.ZodType<EntityRow>;
}

const ENTITY_TABLES = new Map<string, IEntityTable>([
  [
    'account',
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
  entityName: string | undefined;
  items: z.infer<typeof ViewItemRowSchema>[];
  controls: ControlRow[];
}

function fail(code: ViewError['code'], message: string): { isOk: false; error: ViewError } {
  return { isOk: false, error: { code, message } };
}

/** One line that clients can show, such as `email: Invalid email address`. */
function toMessage(error: z.ZodError): string {
  return error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ');
}

function toEntity(id: string, name: string): Omit<EntityData<IUiViewEntity>, 'uiEntityItems'> {
  return { id, name, entityType: BUSINESS_COMPONENT, attributes: {} };
}

function toViewItems(definition: IViewDefinition): Record<string, EntityData<IUiViewItem>> {
  return Object.fromEntries(
    definition.items.map((item) => {
      const controls = definition.controls
        .filter((control) => control.viewItem.id === item.id)
        .map(({ controlName, attributeName, label, requiredLevel }) => ({
          ...toEntity(controlName, controlName),
          label: label ?? attributeName,
          attributeName,
          ...(requiredLevel === undefined ? {} : { requiredLevel }),
        }));
      return [
        item.id,
        {
          ...toEntity(item.id, item.name),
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
    ...toEntity(name, name),
    value: typeof value === 'string' ? value : '',
    type: 'string',
    businessLogic: [],
  };
}

function toView(definition: IViewDefinition, row: EntityRow | undefined): EntityData<IUiView> {
  const entityObject: Record<string, EntityData<IUiViewEntity>> = {};
  if (row !== undefined && definition.entityName !== undefined) {
    const attributeNames = new Set(definition.controls.map((control) => control.attributeName));
    const base = toEntity(row.id, row.name);
    entityObject[definition.entityName] = {
      ...base,
      uiEntityItems: [
        {
          ...base,
          uiAttributes: [...attributeNames].map((name) => toAttribute(name, row)),
          isEditable: true,
          isInactive: false,
        },
      ],
    };
  }
  return {
    ...toEntity(definition.id, definition.name),
    viewItems: toViewItems(definition),
    entityObject,
    loading: false,
  };
}

/**
 * Builds views from the metadata tables and saves the entity they show. Reads JSON files directly
 * until the generic data source replaces it.
 */
@injectable()
export class UiViewService {
  private readonly folders: IDataFolders;

  constructor(@inject(DATA_FOLDERS) folders: IDataFolders) {
    this.folders = folders;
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
    return definition.entityName === undefined
      ? undefined
      : ENTITY_TABLES.get(definition.entityName);
  }

  private async readDefinition(viewId: string): Promise<Result<IViewDefinition, ViewError>> {
    const [views, items, controls] = await Promise.all([
      readTable(path.join(this.folders.examples, 'views.json'), ViewRowSchema),
      readTable(path.join(this.folders.examples, 'view-item.json'), ViewItemRowSchema),
      readTable(path.join(this.folders.examples, 'view-controls.json'), ControlRowSchema),
    ]);
    if (!views.isOk) return fail('storage_error', views.error.message);
    if (!items.isOk) return fail('storage_error', items.error.message);
    if (!controls.isOk) return fail('storage_error', controls.error.message);

    const view = views.data.find((candidate) => candidate.id === viewId);
    if (view === undefined) return fail('not_found', `View ${viewId} not found`);
    const viewItems = items.data.filter((item) => item.view.id === viewId);
    const itemIds = new Set(viewItems.map((item) => item.id));
    return {
      isOk: true,
      data: {
        id: view.id,
        name: view.name,
        entityName: view.object,
        items: viewItems,
        controls: controls.data.filter((control) => itemIds.has(control.viewItem.id)),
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
