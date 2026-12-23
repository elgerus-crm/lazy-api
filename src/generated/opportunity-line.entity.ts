// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every OpportunityLine. */
export const OPPORTUNITY_LINE = 'opportunity_line';

export type OpportunityLineAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'opportunityId'
  | 'productId'
  | 'description'
  | 'quantity'
  | 'unitPrice'
  | 'discountPercent'
  | 'lineAmount';

/**
 * Product in an opportunity
 */
export interface IOpportunityLine extends BusinessModelItemEntityMetadata<OpportunityLineAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Document that has the line
   */
  opportunityId: string;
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
   * Quantity times price, less the discount, without tax
   */
  lineAmount?: number;
}

/**
 * Product in an opportunity
 */
export class BusinessModelOpportunityLineEntity extends BusinessModelItemEntityMetadata<OpportunityLineAttributeName> {
  override readonly entityType = OPPORTUNITY_LINE;
}
