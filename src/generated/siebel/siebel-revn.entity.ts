// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelRevn. */
export const SIEBEL_REVN = 'siebel_revn';

export type SiebelRevnAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'opportunityId'
  | 'productId'
  | 'quantity'
  | 'price'
  | 'revenueAmount'
  | 'effectiveDate'
  | 'createdAt';

/**
 * Expected revenue of an opportunity for a product, also the base of forecasts
 */
export interface ISiebelRevn extends BusinessModelItemEntityMetadata<SiebelRevnAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Opportunity
   */
  opportunityId: string;
  /**
   * Product
   */
  productId: string;
  /**
   * Expected quantity
   */
  quantity: number;
  /**
   * Expected price of one unit
   */
  price: number;
  /**
   * Quantity times price
   */
  revenueAmount?: number;
  /**
   * Day on which the revenue is expected
   */
  effectiveDate?: string;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Expected revenue of an opportunity for a product, also the base of forecasts
 */
export class BusinessModelSiebelRevnEntity extends BusinessModelItemEntityMetadata<SiebelRevnAttributeName> {
  override readonly entityType = SIEBEL_REVN;
}
