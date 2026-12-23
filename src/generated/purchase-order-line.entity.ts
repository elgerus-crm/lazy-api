// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every PurchaseOrderLine. */
export const PURCHASE_ORDER_LINE = 'purchase_order_line';

export type PurchaseOrderLineAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'purchaseOrderId'
  | 'productId'
  | 'description'
  | 'quantity'
  | 'unitPrice'
  | 'discountPercent'
  | 'taxPercent'
  | 'lineAmount'
  | 'receivedQuantity'
  | 'invoicedQuantity';

/**
 * Product in a purchase order
 */
export interface IPurchaseOrderLine extends BusinessModelItemEntityMetadata<PurchaseOrderLineAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Document that has the line
   */
  purchaseOrderId: string;
  /**
   * Product or service
   */
  productId: string;
  /**
   * Text that replaces the product name
   */
  description?: string;
  /**
   * Quantity in the unit of the product
   */
  quantity: number;
  /**
   * Price of one unit without tax
   */
  unitPrice: number;
  /**
   * Discount on the price
   */
  discountPercent?: number;
  /**
   * Tax rate
   */
  taxPercent?: number;
  /**
   * Quantity times price, less the discount, without tax
   */
  lineAmount?: number;
  /**
   * Quantity that has arrived
   */
  receivedQuantity?: number;
  /**
   * Quantity that was invoiced
   */
  invoicedQuantity?: number;
}

/**
 * Product in a purchase order
 */
export class BusinessModelPurchaseOrderLineEntity extends BusinessModelItemEntityMetadata<PurchaseOrderLineAttributeName> {
  override readonly entityType = PURCHASE_ORDER_LINE;
}
