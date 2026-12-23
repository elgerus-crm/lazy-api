// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelInvoice. */
export const SIEBEL_INVOICE = 'siebel_invoice';

export type SiebelInvoiceAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'invoiceNumber'
  | 'invoiceType'
  | 'accountId'
  | 'orderId'
  | 'agreementId'
  | 'projectId'
  | 'status'
  | 'invoiceDate'
  | 'dueDate'
  | 'totalAmount'
  | 'currency'
  | 'createdAt';

/**
 * Amount that a customer owes, or that the own company owes
 */
export interface ISiebelInvoice extends BusinessModelItemEntityMetadata<SiebelInvoiceAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Number of the invoice
   */
  invoiceNumber: string;
  /**
   * Who must pay
   */
  invoiceType: 'Receivable' | 'Payable';
  /**
   * Customer or supplier
   */
  accountId: string;
  /**
   * Order that is billed
   */
  orderId?: string;
  /**
   * Agreement that is billed
   */
  agreementId?: string;
  /**
   * Project that is billed
   */
  projectId?: string;
  /**
   * State of the invoice
   */
  status?: 'New' | 'Open' | 'Partially Paid' | 'Paid' | 'Cancelled';
  /**
   * Date of the invoice
   */
  invoiceDate: string;
  /**
   * Last day to pay
   */
  dueDate?: string;
  /**
   * Amount to pay
   */
  totalAmount?: number;
  /**
   * Currency of all amounts
   */
  currency?: 'EUR' | 'USD' | 'GBP' | 'CHF';
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Amount that a customer owes, or that the own company owes
 */
export class BusinessModelSiebelInvoiceEntity extends BusinessModelItemEntityMetadata<SiebelInvoiceAttributeName> {
  override readonly entityType = SIEBEL_INVOICE;
}
