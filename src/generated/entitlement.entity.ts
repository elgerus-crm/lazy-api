// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every Entitlement. */
export const ENTITLEMENT = 'entitlement';

export type EntitlementAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'accountId'
  | 'contractId'
  | 'productId'
  | 'status'
  | 'supportType'
  | 'startDate'
  | 'endDate'
  | 'responseHours'
  | 'resolutionHours'
  | 'includedCases';

/**
 * Right of a customer to support, with the time in which the own company must answer
 */
export interface IEntitlement extends BusinessModelItemEntityMetadata<EntitlementAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Customer who has the right
   */
  accountId: string;
  /**
   * Contract that gives the right
   */
  contractId?: string;
  /**
   * Product that is covered; all products if empty
   */
  productId?: string;
  /**
   * State of the entitlement
   */
  status: 'draft' | 'active' | 'expired' | 'cancelled';
  /**
   * What the customer receives
   */
  supportType?: 'phone and email' | 'on site' | 'replacement';
  /**
   * First day
   */
  startDate: string;
  /**
   * Last day
   */
  endDate?: string;
  /**
   * Hours until the first answer
   */
  responseHours?: number;
  /**
   * Hours until the solution
   */
  resolutionHours?: number;
  /**
   * Number of cases that are free of charge; no limit if empty
   */
  includedCases?: number;
}

/**
 * Right of a customer to support, with the time in which the own company must answer
 */
export class BusinessModelEntitlementEntity extends BusinessModelItemEntityMetadata<EntitlementAttributeName> {
  override readonly entityType = ENTITLEMENT;
}
