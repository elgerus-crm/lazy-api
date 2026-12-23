// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelDocQuote. */
export const SIEBEL_DOC_QUOTE = 'siebel_doc_quote';

export type SiebelDocQuoteAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'quoteNumber'
  | 'revision'
  | 'accountId'
  | 'contactId'
  | 'opportunityId'
  | 'priceListId'
  | 'paymentTermId'
  | 'status'
  | 'validFrom'
  | 'validUntil'
  | 'currency'
  | 'createdAt';

/**
 * Offer with a guaranteed price
 */
export interface ISiebelDocQuote extends BusinessModelItemEntityMetadata<SiebelDocQuoteAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Number of the quote
   */
  quoteNumber: string;
  /**
   * Version of the quote
   */
  revision?: number;
  /**
   * Account that receives it
   */
  accountId: string;
  /**
   * Person who receives it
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
   * When to pay
   */
  paymentTermId?: string;
  /**
   * State of the quote
   */
  status?: 'In Progress' | 'Approved' | 'Accepted' | 'Rejected' | 'Expired';
  /**
   * First day
   */
  validFrom: string;
  /**
   * Last day
   */
  validUntil?: string;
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
 * Offer with a guaranteed price
 */
export class BusinessModelSiebelDocQuoteEntity extends BusinessModelItemEntityMetadata<SiebelDocQuoteAttributeName> {
  override readonly entityType = SIEBEL_DOC_QUOTE;
}
