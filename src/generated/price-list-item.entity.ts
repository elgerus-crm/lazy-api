// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every PriceListItem. */
export const PRICE_LIST_ITEM = 'price_list_item';

export type PriceListItemAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'priceListId'
  | 'productId'
  | 'unitPrice'
  | 'minimumQuantity'
  | 'discountPercent';

/**
 * Price of a product in a price list
 */
export interface IPriceListItem extends BusinessModelItemEntityMetadata<PriceListItemAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * List that has the price
   */
  priceListId: string;
  /**
   * Product
   */
  productId: string;
  /**
   * Price of one unit without tax
   */
  unitPrice: number;
  /**
   * Smallest quantity for this price
   */
  minimumQuantity?: number;
  /**
   * Discount on the price
   */
  discountPercent?: number;
}

/**
 * Price of a product in a price list
 */
export class BusinessModelPriceListItemEntity extends BusinessModelItemEntityMetadata<PriceListItemAttributeName> {
  override readonly entityType = PRICE_LIST_ITEM;
}
