// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelEntlmnt. */
export const SIEBEL_ENTLMNT = 'siebel_entlmnt';

export type SiebelEntlmntAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'agreementId'
  | 'accountId'
  | 'serviceType'
  | 'startDate'
  | 'endDate'
  | 'createdAt';

/**
 * Right to support that an agreement gives
 */
export interface ISiebelEntlmnt extends BusinessModelItemEntityMetadata<SiebelEntlmntAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Agreement that gives the right
   */
  agreementId: string;
  /**
   * Customer who has the right
   */
  accountId?: string;
  /**
   * Kind of support
   */
  serviceType?: 'Phone' | 'Email' | 'On site' | 'Replacement';
  /**
   * First day
   */
  startDate: string;
  /**
   * Last day
   */
  endDate?: string;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Right to support that an agreement gives
 */
export class BusinessModelSiebelEntlmntEntity extends BusinessModelItemEntityMetadata<SiebelEntlmntAttributeName> {
  override readonly entityType = SIEBEL_ENTLMNT;
}
