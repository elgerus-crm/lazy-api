// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelEntlmntItem. */
export const SIEBEL_ENTLMNT_ITEM = 'siebel_entlmnt_item';

export type SiebelEntlmntItemAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'entitlementId'
  | 'productId'
  | 'assetId'
  | 'createdAt';

/**
 * Product or asset that an entitlement covers
 */
export interface ISiebelEntlmntItem extends BusinessModelItemEntityMetadata<SiebelEntlmntItemAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Entitlement
   */
  entitlementId: string;
  /**
   * Product that is covered
   */
  productId?: string;
  /**
   * Single asset that is covered
   */
  assetId?: string;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Product or asset that an entitlement covers
 */
export class BusinessModelSiebelEntlmntItemEntity extends BusinessModelItemEntityMetadata<SiebelEntlmntItemAttributeName> {
  override readonly entityType = SIEBEL_ENTLMNT_ITEM;
}
