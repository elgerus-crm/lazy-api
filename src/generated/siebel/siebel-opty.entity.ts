// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelOpty. */
export const SIEBEL_OPTY = 'siebel_opty';

export type SiebelOptyAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'accountId'
  | 'contactId'
  | 'positionId'
  | 'stageId'
  | 'sourceId'
  | 'parentOpportunityId'
  | 'businessUnitId'
  | 'status'
  | 'winProbability'
  | 'revenueAmount'
  | 'closeDate'
  | 'description'
  | 'createdAt';

/**
 * Possible sale to an account
 */
export interface ISiebelOpty extends BusinessModelItemEntityMetadata<SiebelOptyAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Account that may buy
   */
  accountId: string;
  /**
   * Main contact
   */
  contactId?: string;
  /**
   * Main position of the sales team
   */
  positionId?: string;
  /**
   * Current step of the sales method
   */
  stageId?: string;
  /**
   * Main origin
   */
  sourceId?: string;
  /**
   * Larger opportunity to which it belongs
   */
  parentOpportunityId?: string;
  /**
   * Business unit that owns it
   */
  businessUnitId?: string;
  /**
   * Result
   */
  status?: 'Pending' | 'Won' | 'Lost';
  /**
   * Chance of winning in percent
   */
  winProbability?: number;
  /**
   * Expected revenue
   */
  revenueAmount?: number;
  /**
   * Day on which the decision is expected
   */
  closeDate: string;
  /**
   * Needs and next steps
   */
  description?: string;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Possible sale to an account
 */
export class BusinessModelSiebelOptyEntity extends BusinessModelItemEntityMetadata<SiebelOptyAttributeName> {
  override readonly entityType = SIEBEL_OPTY;
}
