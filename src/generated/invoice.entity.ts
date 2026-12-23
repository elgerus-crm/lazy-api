// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';
import type { CurrencyCode } from './currency-code.type.js';

/** Value of `entityType` in every Invoice. */
export const INVOICE = 'invoice';

export type InvoiceAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'accountId'
  | 'contactId'
  | 'salesOrderId'
  | 'purchaseOrderId'
  | 'contractId'
  | 'invoiceType'
  | 'status'
  | 'invoiceDate'
  | 'dueDate'
  | 'currency'
  | 'subtotalAmount'
  | 'taxAmount'
  | 'totalAmount'
  | 'paidAmount'
  | 'openAmount'
  | 'notes';

/**
 * Bill to a customer or from a supplier, or a credit
 */
export interface IInvoice extends BusinessModelItemEntityMetadata<InvoiceAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Customer or supplier
   */
  accountId: string;
  /**
   * Person who receives it
   */
  contactId?: string;
  /**
   * Order that is billed
   */
  salesOrderId?: string;
  /**
   * Own order that the supplier bills
   */
  purchaseOrderId?: string;
  /**
   * Contract that is billed
   */
  contractId?: string;
  /**
   * Kind of invoice
   */
  invoiceType: 'sales' | 'purchase' | 'credit';
  /**
   * State of the invoice
   */
  status: 'draft' | 'posted' | 'partially paid' | 'paid' | 'cancelled';
  /**
   * Date of the invoice
   */
  invoiceDate: string;
  /**
   * Last day to pay
   */
  dueDate: string;
  /**
   * Three-letter ISO 4217 code of a currency
   */
  currency: CurrencyCode;
  /**
   * Sum of the lines without tax
   */
  subtotalAmount?: number;
  /**
   * Sum of the taxes
   */
  taxAmount?: number;
  /**
   * Amount with tax
   */
  totalAmount?: number;
  /**
   * Sum of the payments
   */
  paidAmount?: number;
  /**
   * Total less the payments
   */
  openAmount?: number;
  /**
   * Text on the invoice
   */
  notes?: string;
}

/**
 * Bill to a customer or from a supplier, or a credit
 */
export class BusinessModelInvoiceEntity extends BusinessModelItemEntityMetadata<InvoiceAttributeName> {
  override readonly entityType = INVOICE;
}
