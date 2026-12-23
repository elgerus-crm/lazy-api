import path from 'node:path';

import { inject, injectable } from 'tsyringe';
import { z } from 'zod';

import { BUSINESS_MODEL_OBJECT_ITEM } from '@api/model/entity/business-model-object-item.entity.ts';
import { BUSINESS_MODEL_OBJECT_LINK } from '@api/model/entity/business-model-object-link.entity.ts';
import { BUSINESS_MODEL_OBJECT } from '@api/model/entity/business-model-object.entity.ts';
import { VIEW_ITEM_CONTROL } from '@api/model/entity/view-item-control.entity.ts';
import { VIEW_ITEM } from '@api/model/entity/view-item.entity.ts';
import { VIEW_TEMPLATE_SLOT } from '@api/model/entity/view-template-slot.entity.ts';
import { VIEW } from '@api/model/entity/view.entity.ts';
import { EntityMetadata } from '@api/model/metadata/model/entity.metadata.ts';
import type { Result } from '@api/model/metadata/general/result.ts';
import { DATA_FOLDERS } from './data-folders.ts';
import { readTable } from './json-table.ts';
import type { IDataFolders } from './data-folders.ts';
import type { TableError } from './json-table.ts';

type Typed<Row> = Row & { entityType: string; attributes: object };

/** Adds what is the same in every row of a table, so the files do not have to repeat it. */
function addType(entityType: string): <Row extends object>(row: Row) => Typed<Row> {
  return (row) => ({ ...row, entityType, attributes: {} });
}

const ReferenceSchema = z.object({ id: z.string().min(1), name: z.string().min(1) });

const PositionSchema = z.int().min(1);

const LinkSchema = ReferenceSchema.extend({
  source: z.string(),
  sourceField: z.string(),
  target: z.string(),
  targetField: z.string(),
  intermediateEntity: z.string().optional(),
  intermediateSourceField: z.string().optional(),
  intermediateTargetField: z.string().optional(),
  filter: z.string().optional(),
})
  .refine(
    (link) =>
      new Set(
        [link.intermediateEntity, link.intermediateSourceField, link.intermediateTargetField].map(
          (field) => field === undefined,
        ),
      ).size === 1,
    'A many-to-many link needs all three intermediate fields',
  )
  .transform(addType(BUSINESS_MODEL_OBJECT_LINK));

const ObjectItemSchema = ReferenceSchema.extend({ item: z.string(), link: LinkSchema }).transform(
  addType(BUSINESS_MODEL_OBJECT_ITEM),
);

const ObjectSchema = ReferenceSchema.extend({
  main: z.string(),
  items: z.array(ObjectItemSchema),
}).transform(addType(BUSINESS_MODEL_OBJECT));

const ViewSchema = ReferenceSchema.extend({
  description: z.string().optional(),
  object: ReferenceSchema.optional(),
  viewUiTemplate: ReferenceSchema,
}).transform(addType(VIEW));

const TemplateSlotSchema = ReferenceSchema.extend({
  template: ReferenceSchema,
  slotNumber: PositionSchema,
  row: PositionSchema,
  column: PositionSchema,
  columnSpan: PositionSchema,
}).transform(addType(VIEW_TEMPLATE_SLOT));

const ViewItemSchema = ReferenceSchema.extend({
  view: ReferenceSchema,
  uiElement: ReferenceSchema,
  objectItem: z.string().optional(),
  slotNumber: PositionSchema,
}).transform(addType(VIEW_ITEM));

const ControlSchema = ReferenceSchema.extend({
  viewItem: ReferenceSchema,
  attributeName: z.string(),
  controlType: z.enum(['text', 'textarea', 'select', 'checkbox', 'toggle', 'date', 'button']),
  label: z.string().optional(),
  requiredLevel: z.enum(['REQUIRED', 'RECOMMENDED']).optional(),
}).transform(addType(VIEW_ITEM_CONTROL));

/** Reads the metadata tables. Every row is checked, because people edit these files by hand. */
@injectable()
export class MetadataService {
  private readonly folders: IDataFolders;

  constructor(@inject(DATA_FOLDERS) folders: IDataFolders) {
    this.folders = folders;
  }

  public async load(): Promise<Result<EntityMetadata, TableError>> {
    const [objects, views, templateSlots, viewItems, controls] = await Promise.all([
      this.read('business-objects.json', ObjectSchema),
      this.read('views.json', ViewSchema),
      this.read('template-slots.json', TemplateSlotSchema),
      this.read('view-item.json', ViewItemSchema),
      this.read('view-controls.json', ControlSchema),
    ]);
    if (!objects.isOk) return objects;
    if (!views.isOk) return views;
    if (!templateSlots.isOk) return templateSlots;
    if (!viewItems.isOk) return viewItems;
    if (!controls.isOk) return controls;

    return {
      isOk: true,
      data: new EntityMetadata({
        objects: objects.data,
        views: views.data,
        templateSlots: templateSlots.data,
        viewItems: viewItems.data,
        controls: controls.data,
      }),
    };
  }

  private read<Row>(
    fileName: string,
    rowSchema: z.ZodType<Row>,
  ): Promise<Result<Row[], TableError>> {
    return readTable(path.join(this.folders.examples, fileName), rowSchema);
  }
}
