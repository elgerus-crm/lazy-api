// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';
import type { CurrencyCode } from './currency-code.type.js';

/** Value of `entityType` in every Lead. */
export const LEAD = 'lead';

export type LeadAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'companyName'
  | 'contactName'
  | 'jobTitle'
  | 'email'
  | 'phone'
  | 'leadSource'
  | 'status'
  | 'rating'
  | 'estimatedAmount'
  | 'currency'
  | 'campaignId'
  | 'ownerId'
  | 'convertedAccountId'
  | 'convertedOpportunityId'
  | 'description'
  | 'createdAt';

/**
 * Possible customer who is not checked yet. A good lead becomes an account, a contact and an opportunity
 */
export interface ILead extends BusinessModelItemEntityMetadata<LeadAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Company of the person
   */
  companyName: string;
  /**
   * Name of the person
   */
  contactName?: string;
  /**
   * Job of the person
   */
  jobTitle?: string;
  /**
   * Email address
   */
  email?: string;
  /**
   * Phone number
   */
  phone?: string;
  /**
   * How the lead found us
   */
  leadSource?: 'website' | 'campaign' | 'referral' | 'event' | 'phone' | 'partner';
  /**
   * State of the lead
   */
  status: 'new' | 'contacted' | 'qualified' | 'unqualified' | 'converted';
  /**
   * How promising the lead is
   */
  rating?: 'hot' | 'warm' | 'cold';
  /**
   * Possible value
   */
  estimatedAmount?: number;
  /**
   * Three-letter ISO 4217 code of a currency
   */
  currency?: CurrencyCode;
  /**
   * Campaign that brought the lead
   */
  campaignId?: string;
  /**
   * Employee who is responsible
   */
  ownerId?: string;
  /**
   * Account that was created from the lead
   */
  convertedAccountId?: string;
  /**
   * Opportunity that was created from the lead
   */
  convertedOpportunityId?: string;
  /**
   * What the person needs
   */
  description?: string;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt: string;
}

/**
 * Possible customer who is not checked yet. A good lead becomes an account, a contact and an opportunity
 */
export class BusinessModelLeadEntity extends BusinessModelItemEntityMetadata<LeadAttributeName> {
  override readonly entityType = LEAD;
}
