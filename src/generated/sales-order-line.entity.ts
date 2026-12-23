// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SalesOrderLine. */
export const SALES_ORDER_LINE = 'sales_order_line';

export type SalesOrderLineAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'salesOrderId'
  | 'productId'
  | 'description'
  | 'quantity'
  | 'unitPrice'
  | 'discountPercent'
  | 'taxPercent'
  | 'lineAmount'
  | 'deliveredQuantity'
  | 'invoicedQuantity';

/**
 * Product in a sales order
 */
export interface ISalesOrderLine extends BusinessModelItemEntityMetadata<SalesOrderLineAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Document that has the line
   */
  salesOrderId: string;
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
   * Quantity that was delivered
   */
  deliveredQuantity?: number;
  /**
   * Quantity that was invoiced
   */
  invoicedQuantity?: number;
}

/**
 * Product in a sales order
 */
export class BusinessModelSalesOrderLineEntity extends BusinessModelItemEntityMetadata<SalesOrderLineAttributeName> {
  override readonly entityType = SALES_ORDER_LINE;
}
