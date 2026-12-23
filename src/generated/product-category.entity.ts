// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every ProductCategory. */
export const PRODUCT_CATEGORY = 'product_category';

export type ProductCategoryAttributeName = EntityAttributeName | 'parentCategoryId' | 'description';

/**
 * Group of products; groups can contain others
 */
export interface IProductCategory extends BusinessModelItemEntityMetadata<ProductCategoryAttributeName> {
  /**
   * Group that contains this one
   */
  parentCategoryId?: string;
  /**
   * What belongs to the group
   */
  description?: string;
}

/**
 * Group of products; groups can contain others
 */
export class BusinessModelProductCategoryEntity extends BusinessModelItemEntityMetadata<ProductCategoryAttributeName> {
  override readonly entityType = PRODUCT_CATEGORY;
}
