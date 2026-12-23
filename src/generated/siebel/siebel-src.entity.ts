// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelSrc. */
export const SIEBEL_SRC = 'siebel_src';

export type SiebelSrcAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'sourceNumber'
  | 'sourceType'
  | 'status'
  | 'parentSourceId'
  | 'startDate'
  | 'endDate'
  | 'budgetAmount'
  | 'createdAt';

/**
 * Campaigns, events and other origins of leads and opportunities
 */
export interface ISiebelSrc extends BusinessModelItemEntityMetadata<SiebelSrcAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Number of the source
   */
  sourceNumber?: string;
  /**
   * Kind of source
   */
  sourceType: 'Campaign' | 'Event' | 'Website' | 'Referral';
  /**
   * State of the source
   */
  status?: 'Planned' | 'Active' | 'Completed';
  /**
   * Larger campaign to which it belongs
   */
  parentSourceId?: string;
  /**
   * First day
   */
  startDate?: string;
  /**
   * Last day
   */
  endDate?: string;
  /**
   * Planned cost
   */
  budgetAmount?: number;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Campaigns, events and other origins of leads and opportunities
 */
export class BusinessModelSiebelSrcEntity extends BusinessModelItemEntityMetadata<SiebelSrcAttributeName> {
  override readonly entityType = SIEBEL_SRC;
}
