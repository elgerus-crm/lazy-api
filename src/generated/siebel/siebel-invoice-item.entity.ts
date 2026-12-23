// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelInvoiceItem. */
export const SIEBEL_INVOICE_ITEM = 'siebel_invoice_item';

export type SiebelInvoiceItemAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'invoiceId'
  | 'productId'
  | 'quantity'
  | 'unitPrice'
  | 'itemAmount'
  | 'createdAt';

/**
 * Product in an invoice
 */
export interface ISiebelInvoiceItem extends BusinessModelItemEntityMetadata<SiebelInvoiceItemAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Invoice that has the item
   */
  invoiceId: string;
  /**
   * Product
   */
  productId?: string;
  /**
   * Quantity
   */
  quantity: number;
  /**
   * Price of one unit
   */
  unitPrice: number;
  /**
   * Quantity times price
   */
  itemAmount?: number;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Product in an invoice
 */
export class BusinessModelSiebelInvoiceItemEntity extends BusinessModelItemEntityMetadata<SiebelInvoiceItemAttributeName> {
  override readonly entityType = SIEBEL_INVOICE_ITEM;
}
