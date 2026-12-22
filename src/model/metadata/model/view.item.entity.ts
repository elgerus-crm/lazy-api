import type { BusinessModelItemEntityMetadata } from './business.model.item.metadata.ts';
import type { BaseEntity, EntityAttributeName } from './entity.entity.metadata.ts';

export type ViewItemAttributeNames = EntityAttributeName | 'view' | 'uiElement';

export interface ViewItemMetadata extends BusinessModelItemEntityMetadata<ViewItemAttributeNames> {
  view: BaseEntity;
  uiElement: BaseEntity;
}

export type BusinessModelViewItemEntity = BusinessModelItemEntityMetadata<ViewItemAttributeNames>;
