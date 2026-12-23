// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every QuoteLine. */
export const QUOTE_LINE = 'quote_line';

export type QuoteLineAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'quoteId'
  | 'productId'
  | 'description'
  | 'quantity'
  | 'unitPrice'
  | 'discountPercent'
  | 'taxPercent'
  | 'lineAmount';

/**
 * Product in a quote
 */
export interface IQuoteLine extends BusinessModelItemEntityMetadata<QuoteLineAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Document that has the line
   */
  quoteId: string;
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
 * Product in a quote
 */
export class BusinessModelQuoteLineEntity extends BusinessModelItemEntityMetadata<QuoteLineAttributeName> {
  override readonly entityType = QUOTE_LINE;
}
