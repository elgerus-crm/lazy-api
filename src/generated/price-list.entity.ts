// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';
import type { CurrencyCode } from './currency-code.type.js';

/** Value of `entityType` in every PriceList. */
export const PRICE_LIST = 'price_list';

export type PriceListAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'priceListType'
  | 'currency'
  | 'validFrom'
  | 'validUntil'
  | 'isActive'
  | 'description';

/**
 * Set of prices for a group of customers or a period
 */
export interface IPriceList extends BusinessModelItemEntityMetadata<PriceListAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Whether the prices are for selling or buying
   */
  priceListType: 'sales' | 'purchase';
  /**
   * Three-letter ISO 4217 code of a currency
   */
  currency: CurrencyCode;
  /**
   * First day
   */
  validFrom?: string;
  /**
   * Last day
   */
  validUntil?: string;
  /**
   * Whether it can be used
   */
  isActive?: boolean;
  /**
   * For whom the prices are
   */
  description?: string;
}

/**
 * Set of prices for a group of customers or a period
 */
export class BusinessModelPriceListEntity extends BusinessModelItemEntityMetadata<PriceListAttributeName> {
  override readonly entityType = PRICE_LIST;
}
