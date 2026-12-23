// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';
import type { CurrencyCode } from './currency-code.type.js';

/** Value of `entityType` in every PurchaseOrder. */
export const PURCHASE_ORDER = 'purchase_order';

export type PurchaseOrderAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'supplierId'
  | 'contactId'
  | 'ownerId'
  | 'warehouseId'
  | 'status'
  | 'receiptStatus'
  | 'billingStatus'
  | 'orderDate'
  | 'expectedDate'
  | 'supplierReference'
  | 'paymentTerms'
  | 'currency'
  | 'subtotalAmount'
  | 'taxAmount'
  | 'totalAmount'
  | 'notes';

/**
 * Order that the own company sends to a supplier
 */
export interface IPurchaseOrder extends BusinessModelItemEntityMetadata<PurchaseOrderAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Account that delivers
   */
  supplierId: string;
  /**
   * Person at the supplier
   */
  contactId?: string;
  /**
   * Employee who orders
   */
  ownerId?: string;
  /**
   * Warehouse that receives the goods
   */
  warehouseId?: string;
  /**
   * State of the order
   */
  status: 'draft' | 'ordered' | 'completed' | 'cancelled';
  /**
   * How much has arrived
   */
  receiptStatus: 'open' | 'partial' | 'received';
  /**
   * How much was invoiced
   */
  billingStatus: 'open' | 'partial' | 'invoiced';
  /**
   * Date of the order
   */
  orderDate: string;
  /**
   * Day on which the goods should arrive
   */
  expectedDate?: string;
  /**
   * Order number of the supplier
   */
  supplierReference?: string;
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
 * Order that the own company sends to a supplier
 */
export class BusinessModelPurchaseOrderEntity extends BusinessModelItemEntityMetadata<PurchaseOrderAttributeName> {
  override readonly entityType = PURCHASE_ORDER;
}
