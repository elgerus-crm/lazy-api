// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';
import type { CurrencyCode } from './currency-code.type.js';

/** Value of `entityType` in every Quote. */
export const QUOTE = 'quote';

export type QuoteAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'accountId'
  | 'contactId'
  | 'opportunityId'
  | 'priceListId'
  | 'ownerId'
  | 'status'
  | 'quoteDate'
  | 'validUntil'
  | 'paymentTerms'
  | 'currency'
  | 'subtotalAmount'
  | 'taxAmount'
  | 'totalAmount'
  | 'notes';

/**
 * Offer with fixed prices that is sent to an account
 */
export interface IQuote extends BusinessModelItemEntityMetadata<QuoteAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Account that receives the offer
   */
  accountId: string;
  /**
   * Person who receives the offer
   */
  contactId?: string;
  /**
   * Opportunity to which it belongs
   */
  opportunityId?: string;
  /**
   * Prices that were used
   */
  priceListId?: string;
  /**
   * Employee who is responsible
   */
  ownerId?: string;
  /**
   * State of the offer
   */
  status: 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired';
  /**
   * Date of the offer
   */
  quoteDate: string;
  /**
   * Last day on which it can be accepted
   */
  validUntil?: string;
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
   * Text for the customer
   */
  notes?: string;
}

/**
 * Offer with fixed prices that is sent to an account
 */
export class BusinessModelQuoteEntity extends BusinessModelItemEntityMetadata<QuoteAttributeName> {
  override readonly entityType = QUOTE;
}
