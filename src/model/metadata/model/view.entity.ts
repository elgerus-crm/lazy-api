import type { BusinessModelItemEntityMetadata } from './business.model.item.metadata.ts';
import type { BaseEntity, EntityAttributeName } from './entity.entity.metadata.ts';

export type ViewAttributeNames = EntityAttributeName | 'viewUiTemplate';

export interface ViewMetadata extends BusinessModelItemEntityMetadata<ViewAttributeNames> {
  viewUiTemplate: BaseEntity;
}

export type BusinessModelViewEntity = BusinessModelItemEntityMetadata<ViewAttributeNames>;
