// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';
import type { CurrencyCode } from './currency-code.type.js';

/** Value of `entityType` in every Opportunity. */
export const OPPORTUNITY = 'opportunity';

export type OpportunityAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'accountId'
  | 'contactId'
  | 'leadId'
  | 'campaignId'
  | 'ownerId'
  | 'priceListId'
  | 'stage'
  | 'status'
  | 'probabilityPercent'
  | 'amount'
  | 'currency'
  | 'expectedCloseDate'
  | 'actualCloseDate'
  | 'lostReason'
  | 'description'
  | 'createdAt';

/**
 * Possible sale to an account, followed through the stages of the sales process
 */
export interface IOpportunity extends BusinessModelItemEntityMetadata<OpportunityAttributeName> {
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
   * Lead from which it was created
   */
  leadId?: string;
  /**
   * Campaign that led to it
   */
  campaignId?: string;
  /**
   * Employee who is responsible
   */
  ownerId?: string;
  /**
   * Prices to offer
   */
  priceListId?: string;
  /**
   * Step of the sales process
   */
  stage: 'qualification' | 'analysis' | 'proposal' | 'negotiation' | 'closed';
  /**
   * Result
   */
  status: 'open' | 'won' | 'lost';
  /**
   * Chance of winning
   */
  probabilityPercent?: number;
  /**
   * Expected value without tax
   */
  amount?: number;
  /**
   * Three-letter ISO 4217 code of a currency
   */
  currency: CurrencyCode;
  /**
   * Day on which the decision is expected
   */
  expectedCloseDate: string;
  /**
   * Day of the decision
   */
  actualCloseDate?: string;
  /**
   * Why it was lost
   */
  lostReason?: 'price' | 'competitor' | 'no budget' | 'timing' | 'other';
  /**
   * Needs and next steps
   */
  description?: string;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt: string;
}

/**
 * Possible sale to an account, followed through the stages of the sales process
 */
export class BusinessModelOpportunityEntity extends BusinessModelItemEntityMetadata<OpportunityAttributeName> {
  override readonly entityType = OPPORTUNITY;
}
