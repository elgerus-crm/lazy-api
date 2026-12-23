// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelProdInv. */
export const SIEBEL_PROD_INV = 'siebel_prod_inv';

export type SiebelProdInvAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'productLocationId'
  | 'availability'
  | 'condition'
  | 'quantity'
  | 'createdAt';

/**
 * Quantity of a product at a location, by condition and availability. Only transactions change it
 */
export interface ISiebelProdInv extends BusinessModelItemEntityMetadata<SiebelProdInvAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Product at a location
   */
  productLocationId: string;
  /**
   * Whether it can be used
   */
  availability: 'On Hand' | 'Reserved' | 'On Order';
  /**
   * Condition of the products
   */
  condition: 'Good' | 'Defective';
  /**
   * Quantity
   */
  quantity: number;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Quantity of a product at a location, by condition and availability. Only transactions change it
 */
export class BusinessModelSiebelProdInvEntity extends BusinessModelItemEntityMetadata<SiebelProdInvAttributeName> {
  override readonly entityType = SIEBEL_PROD_INV;
}
