// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every InvoiceLine. */
export const INVOICE_LINE = 'invoice_line';

export type InvoiceLineAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'invoiceId'
  | 'productId'
  | 'description'
  | 'quantity'
  | 'unitPrice'
  | 'discountPercent'
  | 'taxPercent'
  | 'lineAmount';

/**
 * Product in an invoice
 */
export interface IInvoiceLine extends BusinessModelItemEntityMetadata<InvoiceLineAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Document that has the line
   */
  invoiceId: string;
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
}

/**
 * Product in an invoice
 */
export class BusinessModelInvoiceLineEntity extends BusinessModelItemEntityMetadata<InvoiceLineAttributeName> {
  override readonly entityType = INVOICE_LINE;
}
