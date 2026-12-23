// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';
import type { IBusinessModelObjectItem } from './business-model-object-item.entity.js';

/** Value of `entityType` in every BusinessModelObject. */
export const BUSINESS_MODEL_OBJECT = 'business_model_object';

export type BusinessModelObjectAttributeName = EntityAttributeName | 'main' | 'items';

/**
 * A main entity together with its linked entities
 */
export interface IBusinessModelObject extends BusinessModelItemEntityMetadata<BusinessModelObjectAttributeName> {
  /**
   * Entity type of the main item
   */
  main: string;
  /**
   * Linked entities
   */
  items: IBusinessModelObjectItem[];
}

/**
 * A main entity together with its linked entities
 */
export class BusinessModelObjectEntity extends BusinessModelItemEntityMetadata<BusinessModelObjectAttributeName> {
  override readonly entityType = BUSINESS_MODEL_OBJECT;
}
