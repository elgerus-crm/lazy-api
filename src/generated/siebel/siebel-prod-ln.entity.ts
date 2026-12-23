// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelProdLn. */
export const SIEBEL_PROD_LN = 'siebel_prod_ln';

export type SiebelProdLnAttributeName =
  EntityAttributeName | 'ownerOrganizationId' | 'parentLineId' | 'description' | 'createdAt';

/**
 * Products that belong together
 */
export interface ISiebelProdLn extends BusinessModelItemEntityMetadata<SiebelProdLnAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Larger product line
   */
  parentLineId?: string;
  /**
   * What belongs to it
   */
  description?: string;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Products that belong together
 */
export class BusinessModelSiebelProdLnEntity extends BusinessModelItemEntityMetadata<SiebelProdLnAttributeName> {
  override readonly entityType = SIEBEL_PROD_LN;
}
