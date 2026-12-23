// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';
import type { CurrencyCode } from './currency-code.type.js';

/** Value of `entityType` in every Payment. */
export const PAYMENT = 'payment';

export type PaymentAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'accountId'
  | 'invoiceId'
  | 'direction'
  | 'method'
  | 'status'
  | 'paymentDate'
  | 'amount'
  | 'currency'
  | 'reference';

/**
 * Money that was received or paid
 */
export interface IPayment extends BusinessModelItemEntityMetadata<PaymentAttributeName> {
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
   * Whether money comes in or goes out
   */
  direction: 'incoming' | 'outgoing';
  /**
   * How it was paid
   */
  method?: 'bank transfer' | 'card' | 'direct debit' | 'cash';
  /**
   * State of the payment
   */
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  /**
   * Day of the payment
   */
  paymentDate: string;
  /**
   * Amount of the payment
   */
  amount: number;
  /**
   * Three-letter ISO 4217 code of a currency
   */
  currency: CurrencyCode;
  /**
   * Text of the bank or card company
   */
  reference?: string;
}

/**
 * Money that was received or paid
 */
export class BusinessModelPaymentEntity extends BusinessModelItemEntityMetadata<PaymentAttributeName> {
  override readonly entityType = PAYMENT;
}
