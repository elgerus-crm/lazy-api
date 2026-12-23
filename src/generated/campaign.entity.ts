// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';
import type { CurrencyCode } from './currency-code.type.js';

/** Value of `entityType` in every Campaign. */
export const CAMPAIGN = 'campaign';

export type CampaignAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'campaignType'
  | 'status'
  | 'startDate'
  | 'endDate'
  | 'budgetAmount'
  | 'actualCostAmount'
  | 'expectedRevenueAmount'
  | 'currency'
  | 'ownerId'
  | 'description';

/**
 * Marketing action that creates leads
 */
export interface ICampaign extends BusinessModelItemEntityMetadata<CampaignAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Kind of campaign
   */
  campaignType: 'email' | 'event' | 'webinar' | 'advertising' | 'referral';
  /**
   * State of the campaign
   */
  status: 'planned' | 'active' | 'completed' | 'cancelled';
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
   * Cost until now
   */
  actualCostAmount?: number;
  /**
   * Revenue that the campaign should bring
   */
  expectedRevenueAmount?: number;
  /**
   * Three-letter ISO 4217 code of a currency
   */
  currency: CurrencyCode;
  /**
   * Employee who is responsible
   */
  ownerId?: string;
  /**
   * Goal and contents
   */
  description?: string;
}

/**
 * Marketing action that creates leads
 */
export class BusinessModelCampaignEntity extends BusinessModelItemEntityMetadata<CampaignAttributeName> {
  override readonly entityType = CAMPAIGN;
}
