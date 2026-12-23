// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelSrcPayment. */
export const SIEBEL_SRC_PAYMENT = 'siebel_src_payment';

export type SiebelSrcPaymentAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'accountId'
  | 'invoiceId'
  | 'orderId'
  | 'paymentMethod'
  | 'status'
  | 'paymentDate'
  | 'amount'
  | 'currency'
  | 'createdAt';

/**
 * Money that was received or paid, for invoices or directly for an order
 */
export interface ISiebelSrcPayment extends BusinessModelItemEntityMetadata<SiebelSrcPaymentAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Who paid or was paid
   */
  accountId: string;
  /**
   * Invoice that is settled
   */
  invoiceId?: string;
  /**
   * Order that is settled directly
   */
  orderId?: string;
  /**
   * How it was paid
   */
  paymentMethod?: 'Bank transfer' | 'Credit card' | 'Direct debit' | 'Cash';
  /**
   * State of the payment
   */
  status?: 'Pending' | 'Settled' | 'Failed';
  /**
   * Day of the payment
   */
  paymentDate: string;
  /**
   * Amount of the payment
   */
  amount: number;
  /**
   * Currency of the amount
   */
  currency?: 'EUR' | 'USD' | 'GBP' | 'CHF';
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Money that was received or paid, for invoices or directly for an order
 */
export class BusinessModelSiebelSrcPaymentEntity extends BusinessModelItemEntityMetadata<SiebelSrcPaymentAttributeName> {
  override readonly entityType = SIEBEL_SRC_PAYMENT;
}
