import type { BusinessModelItemEntityMetadata } from './business.model.item.metadata.ts';
import type { BaseEntity, EntityAttributeName } from './entity.entity.metadata.ts';

export type ViewItemControlAttributeNames =
  EntityAttributeName | 'viewItem' | 'attributeName' | 'controlName';

export interface ViewItemControlMetadata extends BusinessModelItemEntityMetadata<ViewItemControlAttributeNames> {
  viewItem: BaseEntity;
  attributeName: string;
  controlName: string;
}

export type BusinessModelViewItemControlEntity =
  BusinessModelItemEntityMetadata<ViewItemControlAttributeNames>;
