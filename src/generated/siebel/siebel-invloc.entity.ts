// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelInvloc. */
export const SIEBEL_INVLOC = 'siebel_invloc';

export type SiebelInvlocAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'locationType'
  | 'parentLocationId'
  | 'organizationId'
  | 'addressId'
  | 'createdAt';

/**
 * Place with products, such as a warehouse or the van of an engineer
 */
export interface ISiebelInvloc extends BusinessModelItemEntityMetadata<SiebelInvlocAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Kind of place
   */
  locationType: 'Warehouse' | 'Trunk' | 'Supplier' | 'Customer';
  /**
   * Place from which it is filled
   */
  parentLocationId?: string;
  /**
   * Account or division that owns it
   */
  organizationId?: string;
  /**
   * Address
   */
  addressId?: string;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Place with products, such as a warehouse or the van of an engineer
 */
export class BusinessModelSiebelInvlocEntity extends BusinessModelItemEntityMetadata<SiebelInvlocAttributeName> {
  override readonly entityType = SIEBEL_INVLOC;
}
