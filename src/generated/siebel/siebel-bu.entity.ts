// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelBu. */
export const SIEBEL_BU = 'siebel_bu';

export type SiebelBuAttributeName =
  EntityAttributeName | 'ownerOrganizationId' | 'parRowId' | 'description' | 'createdAt';

/**
 * Organization whose people see only their own data
 */
export interface ISiebelBu extends BusinessModelItemEntityMetadata<SiebelBuAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Party that this row extends
   */
  parRowId: string;
  /**
   * What the unit does
   */
  description?: string;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Organization whose people see only their own data
 */
export class BusinessModelSiebelBuEntity extends BusinessModelItemEntityMetadata<SiebelBuAttributeName> {
  override readonly entityType = SIEBEL_BU;
}
