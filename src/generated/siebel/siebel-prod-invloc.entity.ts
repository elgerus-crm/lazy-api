// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelProdInvloc. */
export const SIEBEL_PROD_INVLOC = 'siebel_prod_invloc';

export type SiebelProdInvlocAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'productId'
  | 'locationId'
  | 'minimumQuantity'
  | 'createdAt';

/**
 * Product that is kept at an inventory location
 */
export interface ISiebelProdInvloc extends BusinessModelItemEntityMetadata<SiebelProdInvlocAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Product
   */
  productId: string;
  /**
   * Inventory location
   */
  locationId: string;
  /**
   * Order again below this quantity
   */
  minimumQuantity?: number;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Product that is kept at an inventory location
 */
export class BusinessModelSiebelProdInvlocEntity extends BusinessModelItemEntityMetadata<SiebelProdInvlocAttributeName> {
  override readonly entityType = SIEBEL_PROD_INVLOC;
}
