// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelStg. */
export const SIEBEL_STG = 'siebel_stg';

export type SiebelStgAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'sequence'
  | 'winProbability'
  | 'description'
  | 'createdAt';

/**
 * Step of a sales method
 */
export interface ISiebelStg extends BusinessModelItemEntityMetadata<SiebelStgAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Position in the sales method
   */
  sequence: number;
  /**
   * Usual chance of winning in percent
   */
  winProbability?: number;
  /**
   * What must be done
   */
  description?: string;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Step of a sales method
 */
export class BusinessModelSiebelStgEntity extends BusinessModelItemEntityMetadata<SiebelStgAttributeName> {
  override readonly entityType = SIEBEL_STG;
}
