// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelOrgGroup. */
export const SIEBEL_ORG_GROUP = 'siebel_org_group';

export type SiebelOrgGroupAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'parRowId'
  | 'householdType'
  | 'primaryContactId'
  | 'createdAt';

/**
 * People who live together or buy together
 */
export interface ISiebelOrgGroup extends BusinessModelItemEntityMetadata<SiebelOrgGroupAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Party that this row extends
   */
  parRowId: string;
  /**
   * Kind of household
   */
  householdType?: 'Family' | 'Single' | 'Other';
  /**
   * Main person
   */
  primaryContactId?: string;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * People who live together or buy together
 */
export class BusinessModelSiebelOrgGroupEntity extends BusinessModelItemEntityMetadata<SiebelOrgGroupAttributeName> {
  override readonly entityType = SIEBEL_ORG_GROUP;
}
