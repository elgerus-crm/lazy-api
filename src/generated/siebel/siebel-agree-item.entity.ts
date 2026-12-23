// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelAgreeItem. */
export const SIEBEL_AGREE_ITEM = 'siebel_agree_item';

export type SiebelAgreeItemAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'agreementId'
  | 'productId'
  | 'lineNumber'
  | 'quantity'
  | 'netPrice'
  | 'createdAt';

/**
 * Product or service that an agreement covers
 */
export interface ISiebelAgreeItem extends BusinessModelItemEntityMetadata<SiebelAgreeItemAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Agreement that has the item
   */
  agreementId: string;
  /**
   * Product or service
   */
  productId: string;
  /**
   * Position in the agreement
   */
  lineNumber: number;
  /**
   * Agreed quantity
   */
  quantity: number;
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
 * Product or service that an agreement covers
 */
export class BusinessModelSiebelAgreeItemEntity extends BusinessModelItemEntityMetadata<SiebelAgreeItemAttributeName> {
  override readonly entityType = SIEBEL_AGREE_ITEM;
}
