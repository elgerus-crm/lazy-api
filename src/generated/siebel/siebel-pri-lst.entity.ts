// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelPriLst. */
export const SIEBEL_PRI_LST = 'siebel_pri_lst';

export type SiebelPriLstAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'currency'
  | 'startDate'
  | 'endDate'
  | 'description'
  | 'createdAt';

/**
 * Set of prices for some customers or a period
 */
export interface ISiebelPriLst extends BusinessModelItemEntityMetadata<SiebelPriLstAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Currency of all prices
   */
  currency?: 'EUR' | 'USD' | 'GBP' | 'CHF';
  /**
   * First day
   */
  startDate?: string;
  /**
   * Last day
   */
  endDate?: string;
  /**
   * For whom the prices are
   */
  description?: string;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Set of prices for some customers or a period
 */
export class BusinessModelSiebelPriLstEntity extends BusinessModelItemEntityMetadata<SiebelPriLstAttributeName> {
  override readonly entityType = SIEBEL_PRI_LST;
}
