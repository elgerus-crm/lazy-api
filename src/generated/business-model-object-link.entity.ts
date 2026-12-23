// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every BusinessModelObjectLink. */
export const BUSINESS_MODEL_OBJECT_LINK = 'business_model_object_link';

export type BusinessModelObjectLinkAttributeName =
  | EntityAttributeName
  | 'source'
  | 'sourceField'
  | 'target'
  | 'targetField'
  | 'intermediateEntity'
  | 'intermediateSourceField'
  | 'intermediateTargetField'
  | 'filter';

/**
 * Joins two entities by field name. A many-to-many link sets all three intermediate fields
 */
export interface IBusinessModelObjectLink extends BusinessModelItemEntityMetadata<BusinessModelObjectLinkAttributeName> {
  /**
   * Entity type of the first entity
   */
  source: string;
  /**
   * Field of the first entity
   */
  sourceField: string;
  /**
   * Entity type of the second entity
   */
  target: string;
  /**
   * Field of the second entity
   */
  targetField: string;
  /**
   * Entity type that joins both in a many-to-many link
   */
  intermediateEntity?: string;
  /**
   * Field that points to the first entity
   */
  intermediateSourceField?: string;
  /**
   * Field that points to the second entity
   */
  intermediateTargetField?: string;
  /**
   * RSQL filter for the linked items
   */
  filter?: string;
}

/**
 * Joins two entities by field name. A many-to-many link sets all three intermediate fields
 */
export class BusinessModelObjectLinkEntity extends BusinessModelItemEntityMetadata<BusinessModelObjectLinkAttributeName> {
  override readonly entityType = BUSINESS_MODEL_OBJECT_LINK;
}
