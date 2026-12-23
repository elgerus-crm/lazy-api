import type { IBusinessModelObject } from '@api/model/entity/business-model-object.entity.ts';
import type { IEntityEvent } from '@api/model/entity/entity-event.entity.ts';
import type { IViewItemControl } from '@api/model/entity/view-item-control.entity.ts';
import type { IViewItem } from '@api/model/entity/view-item.entity.ts';
import type { IViewTemplateSlot } from '@api/model/entity/view-template-slot.entity.ts';
import type { IView } from '@api/model/entity/view.entity.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import { BusinessModelItemEntityMetadata } from './business.model.item.metadata.ts';

export const ENTITY_METADATA = 'entity_metadata';

/** Rows of every metadata table. */
export interface IMetadataTables {
  objects: EntityData<IBusinessModelObject>[];
  views: EntityData<IView>[];
  templateSlots: EntityData<IViewTemplateSlot>[];
  viewItems: EntityData<IViewItem>[];
  controls: EntityData<IViewItemControl>[];
  events: EntityData<IEntityEvent>[];
}

/**
 * All metadata tables together. Written by hand because it is no row of a table itself; a test keeps
 * it equal to `EntityMetadata` in `openapi.yaml`.
 */
export class EntityMetadata
  extends BusinessModelItemEntityMetadata<keyof IMetadataTables>
  implements IMetadataTables
{
  override readonly entityType: string = ENTITY_METADATA;
  readonly objects: EntityData<IBusinessModelObject>[];
  readonly views: EntityData<IView>[];
  readonly templateSlots: EntityData<IViewTemplateSlot>[];
  readonly viewItems: EntityData<IViewItem>[];
  readonly controls: EntityData<IViewItemControl>[];
  readonly events: EntityData<IEntityEvent>[];

  constructor(tables: IMetadataTables) {
    super({ id: 'metadata', name: 'Metadata', attributes: {} });
    this.objects = tables.objects;
    this.views = tables.views;
    this.templateSlots = tables.templateSlots;
    this.viewItems = tables.viewItems;
    this.controls = tables.controls;
    this.events = tables.events;
  }
}
