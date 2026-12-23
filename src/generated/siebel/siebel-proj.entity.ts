// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelProj. */
export const SIEBEL_PROJ = 'siebel_proj';

export type SiebelProjAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'projectNumber'
  | 'accountId'
  | 'opportunityId'
  | 'status'
  | 'startDate'
  | 'endDate'
  | 'description'
  | 'createdAt';

/**
 * Work for a customer or for the own company
 */
export interface ISiebelProj extends BusinessModelItemEntityMetadata<SiebelProjAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Number of the project
   */
  projectNumber?: string;
  /**
   * Customer
   */
  accountId?: string;
  /**
   * Opportunity from which it came
   */
  opportunityId?: string;
  /**
   * State of the project
   */
  status?: 'Proposed' | 'Active' | 'Completed' | 'Cancelled';
  /**
   * Planned first day
   */
  startDate?: string;
  /**
   * Planned last day
   */
  endDate?: string;
  /**
   * Goal and scope
   */
  description?: string;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Work for a customer or for the own company
 */
export class BusinessModelSiebelProjEntity extends BusinessModelItemEntityMetadata<SiebelProjAttributeName> {
  override readonly entityType = SIEBEL_PROJ;
}
