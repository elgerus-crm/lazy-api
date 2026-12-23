import { inject, injectable } from 'tsyringe';

import { BUSINESS_MODEL_OBJECT } from '@api/model/entity/business-model-object.entity.ts';
import { ENTITY_EVENT } from '@api/model/entity/entity-event.entity.ts';
import { VIEW_ITEM_CONTROL } from '@api/model/entity/view-item-control.entity.ts';
import { VIEW_ITEM } from '@api/model/entity/view-item.entity.ts';
import { VIEW_TEMPLATE_SLOT } from '@api/model/entity/view-template-slot.entity.ts';
import { VIEW } from '@api/model/entity/view.entity.ts';
import { EntityMetadata } from '@api/model/metadata/model/entity.metadata.ts';
import { fail } from './data/data-source.adapter.ts';
import { GenericDataSourceService } from './data/generic-data-source.service.ts';
import type { IBusinessModelObjectLink } from '@api/model/entity/business-model-object-link.entity.ts';
import type { IBusinessModelObject } from '@api/model/entity/business-model-object.entity.ts';
import type { IEntityEvent } from '@api/model/entity/entity-event.entity.ts';
import type { IViewItemControl } from '@api/model/entity/view-item-control.entity.ts';
import type { IViewItem } from '@api/model/entity/view-item.entity.ts';
import type { IViewTemplateSlot } from '@api/model/entity/view-template-slot.entity.ts';
import type { IView } from '@api/model/entity/view.entity.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import type { Result } from '@api/model/metadata/general/result.ts';
import type { DataSourceError } from './data/data-source.adapter.ts';

/** `openapi.yaml` cannot express that these three fields belong together. */
function isIncomplete(link: EntityData<IBusinessModelObjectLink>): boolean {
  const fields = [
    link.intermediateEntity,
    link.intermediateSourceField,
    link.intermediateTargetField,
  ];
  return fields.includes(undefined) && fields.some((field) => field !== undefined);
}

/** Combines the metadata tables. */
@injectable()
export class MetadataService {
  private readonly dataSource: GenericDataSourceService;

  constructor(@inject(GenericDataSourceService) dataSource: GenericDataSourceService) {
    this.dataSource = dataSource;
  }

  public async load(): Promise<Result<EntityMetadata, DataSourceError>> {
    const [objects, views, templateSlots, viewItems, controls, events] = await Promise.all([
      this.dataSource.find<EntityData<IBusinessModelObject>>(BUSINESS_MODEL_OBJECT),
      this.dataSource.find<EntityData<IView>>(VIEW),
      this.dataSource.find<EntityData<IViewTemplateSlot>>(VIEW_TEMPLATE_SLOT),
      this.dataSource.find<EntityData<IViewItem>>(VIEW_ITEM),
      this.dataSource.find<EntityData<IViewItemControl>>(VIEW_ITEM_CONTROL),
      this.dataSource.find<EntityData<IEntityEvent>>(ENTITY_EVENT),
    ]);
    if (!objects.isOk) return objects;
    if (!views.isOk) return views;
    if (!templateSlots.isOk) return templateSlots;
    if (!viewItems.isOk) return viewItems;
    if (!controls.isOk) return controls;
    if (!events.isOk) return events;

    const links = objects.data.flatMap((object) => object.items.map((item) => item.link));
    const incomplete = links.find(isIncomplete);
    if (incomplete !== undefined) {
      return fail(
        'storage_error',
        `Link ${incomplete.id}: a many-to-many link needs all three intermediate fields`,
      );
    }
    return {
      isOk: true,
      data: new EntityMetadata({
        objects: objects.data,
        views: views.data,
        templateSlots: templateSlots.data,
        viewItems: viewItems.data,
        controls: controls.data,
        events: events.data,
      }),
    };
  }
}
