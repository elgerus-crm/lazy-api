// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelOrderItem. */
export const SIEBEL_ORDER_ITEM = 'siebel_order_item';

export type SiebelOrderItemAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'orderId'
  | 'productId'
  | 'assetId'
  | 'lineNumber'
  | 'quantity'
  | 'shippedQuantity'
  | 'netPrice'
  | 'status'
  | 'createdAt';

/**
 * Product in an order
 */
export interface ISiebelOrderItem extends BusinessModelItemEntityMetadata<SiebelOrderItemAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Order that has the item
   */
  orderId: string;
  /**
   * Product
   */
  productId: string;
  /**
   * Asset that is serviced or returned
   */
  assetId?: string;
  /**
   * Position in the order
   */
  lineNumber: number;
  /**
   * Requested quantity
   */
  quantity: number;
  /**
   * Quantity that has left
   */
  shippedQuantity?: number;
  /**
   * Price of one unit after discounts
   */
  netPrice: number;
  /**
   * State of the item
   */
  status?: 'Open' | 'Shipped' | 'Closed';
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Product in an order
 */
export class BusinessModelSiebelOrderItemEntity extends BusinessModelItemEntityMetadata<SiebelOrderItemAttributeName> {
  override readonly entityType = SIEBEL_ORDER_ITEM;
}
