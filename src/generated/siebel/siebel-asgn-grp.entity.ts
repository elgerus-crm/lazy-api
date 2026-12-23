// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelAsgnGrp. */
export const SIEBEL_ASGN_GRP = 'siebel_asgn_grp';

export type SiebelAsgnGrpAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'startDate'
  | 'endDate'
  | 'description'
  | 'createdAt';

/**
 * Rules that decide who is responsible for new records
 */
export interface ISiebelAsgnGrp extends BusinessModelItemEntityMetadata<SiebelAsgnGrpAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * First day
   */
  startDate?: string;
  /**
   * Last day
   */
  endDate?: string;
  /**
   * Which records belong to it
   */
  description?: string;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Rules that decide who is responsible for new records
 */
export class BusinessModelSiebelAsgnGrpEntity extends BusinessModelItemEntityMetadata<SiebelAsgnGrpAttributeName> {
  override readonly entityType = SIEBEL_ASGN_GRP;
}
