// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelPriLstItem. */
export const SIEBEL_PRI_LST_ITEM = 'siebel_pri_lst_item';

export type SiebelPriLstItemAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'priceListId'
  | 'productId'
  | 'listPrice'
  | 'minimumPrice'
  | 'createdAt';

/**
 * Price of a product in a price list
 */
export interface ISiebelPriLstItem extends BusinessModelItemEntityMetadata<SiebelPriLstItemAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Price list
   */
  priceListId: string;
  /**
   * Product
   */
  productId: string;
  /**
   * Usual price of one unit
   */
  listPrice: number;
  /**
   * Lowest price that is allowed
   */
  minimumPrice?: number;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Price of a product in a price list
 */
export class BusinessModelSiebelPriLstItemEntity extends BusinessModelItemEntityMetadata<SiebelPriLstItemAttributeName> {
  override readonly entityType = SIEBEL_PRI_LST_ITEM;
}
