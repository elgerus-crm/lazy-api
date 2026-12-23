// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelLead. */
export const SIEBEL_LEAD = 'siebel_lead';

export type SiebelLeadAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'leadNumber'
  | 'status'
  | 'quality'
  | 'accountId'
  | 'contactId'
  | 'sourceId'
  | 'opportunityId'
  | 'description'
  | 'createdAt';

/**
 * Interest of a new or existing customer, which can become an opportunity
 */
export interface ISiebelLead extends BusinessModelItemEntityMetadata<SiebelLeadAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Number of the lead
   */
  leadNumber?: string;
  /**
   * State of the lead
   */
  status?: 'New' | 'Qualified' | 'Converted' | 'Rejected' | 'Retired';
  /**
   * How promising it is
   */
  quality?: 'Excellent' | 'High' | 'Fair' | 'Poor';
  /**
   * Account
   */
  accountId?: string;
  /**
   * Person who is interested
   */
  contactId?: string;
  /**
   * Origin of the lead
   */
  sourceId?: string;
  /**
   * Opportunity that it became
   */
  opportunityId?: string;
  /**
   * What the person needs
   */
  description?: string;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Interest of a new or existing customer, which can become an opportunity
 */
export class BusinessModelSiebelLeadEntity extends BusinessModelItemEntityMetadata<SiebelLeadAttributeName> {
  override readonly entityType = SIEBEL_LEAD;
}
