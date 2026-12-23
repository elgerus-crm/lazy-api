// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelQuoteItem. */
export const SIEBEL_QUOTE_ITEM = 'siebel_quote_item';

export type SiebelQuoteItemAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'quoteId'
  | 'productId'
  | 'lineNumber'
  | 'quantity'
  | 'listPrice'
  | 'netPrice'
  | 'createdAt';

/**
 * Product in a quote
 */
export interface ISiebelQuoteItem extends BusinessModelItemEntityMetadata<SiebelQuoteItemAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Quote that has the item
   */
  quoteId: string;
  /**
   * Product
   */
  productId: string;
  /**
   * Position in the quote
   */
  lineNumber: number;
  /**
   * Requested quantity
   */
  quantity: number;
  /**
   * Price of one unit in the price list
   */
  listPrice?: number;
  /**
   * Price of one unit after discounts
   */
  netPrice: number;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Product in a quote
 */
export class BusinessModelSiebelQuoteItemEntity extends BusinessModelItemEntityMetadata<SiebelQuoteItemAttributeName> {
  override readonly entityType = SIEBEL_QUOTE_ITEM;
}
