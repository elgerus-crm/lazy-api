// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';
import type { CurrencyCode } from './currency-code.type.js';

/** Value of `entityType` in every SalesOrder. */
export const SALES_ORDER = 'sales_order';

export type SalesOrderAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'accountId'
  | 'contactId'
  | 'quoteId'
  | 'opportunityId'
  | 'ownerId'
  | 'warehouseId'
  | 'billingAddressId'
  | 'shippingAddressId'
  | 'status'
  | 'deliveryStatus'
  | 'billingStatus'
  | 'orderDate'
  | 'requestedDeliveryDate'
  | 'customerReference'
  | 'paymentTerms'
  | 'currency'
  | 'subtotalAmount'
  | 'taxAmount'
  | 'totalAmount'
  | 'notes';

/**
 * Order of a customer that must be delivered and invoiced
 */
export interface ISalesOrder extends BusinessModelItemEntityMetadata<SalesOrderAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Customer
   */
  accountId: string;
  /**
   * Person who ordered
   */
  contactId?: string;
  /**
   * Quote that was accepted
   */
  quoteId?: string;
  /**
   * Opportunity that was won
   */
  opportunityId?: string;
  /**
   * Employee who is responsible
   */
  ownerId?: string;
  /**
   * Warehouse that delivers
   */
  warehouseId?: string;
  /**
   * Address for the invoice
   */
  billingAddressId?: string;
  /**
   * Address for the delivery
   */
  shippingAddressId?: string;
  /**
   * State of the order
   */
  status: 'draft' | 'confirmed' | 'completed' | 'cancelled';
  /**
   * How much was delivered
   */
  deliveryStatus: 'open' | 'partial' | 'delivered';
  /**
   * How much was invoiced
   */
  billingStatus: 'open' | 'partial' | 'invoiced';
  /**
   * Date of the order
   */
  orderDate: string;
  /**
   * Day on which the customer needs it
   */
  requestedDeliveryDate?: string;
  /**
   * Order number of the customer
   */
  customerReference?: string;
  /**
   * When to pay
   */
  paymentTerms?: 'prepaid' | 'on receipt' | '14 days' | '30 days' | '60 days';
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
   * Internal notes
   */
  notes?: string;
}

/**
 * Order of a customer that must be delivered and invoiced
 */
export class BusinessModelSalesOrderEntity extends BusinessModelItemEntityMetadata<SalesOrderAttributeName> {
  override readonly entityType = SALES_ORDER;
}
