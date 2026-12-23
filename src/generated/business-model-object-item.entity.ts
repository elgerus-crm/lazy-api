// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';
import type { IBusinessModelObjectLink } from './business-model-object-link.entity.js';

/** Value of `entityType` in every BusinessModelObjectItem. */
export const BUSINESS_MODEL_OBJECT_ITEM = 'business_model_object_item';

export type BusinessModelObjectItemAttributeName = EntityAttributeName | 'item' | 'link';

/**
 * An entity linked to the main item of a business object
 */
export interface IBusinessModelObjectItem extends BusinessModelItemEntityMetadata<BusinessModelObjectItemAttributeName> {
  /**
   * Entity type of the linked item
   */
  item: string;
  /**
   * Joins two entities by field name. A many-to-many link sets all three intermediate fields
   */
  link: IBusinessModelObjectLink;
}

/**
 * An entity linked to the main item of a business object
 */
export class BusinessModelObjectItemEntity extends BusinessModelItemEntityMetadata<BusinessModelObjectItemAttributeName> {
  override readonly entityType = BUSINESS_MODEL_OBJECT_ITEM;
}
