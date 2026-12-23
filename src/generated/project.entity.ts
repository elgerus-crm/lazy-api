// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';
import type { CurrencyCode } from './currency-code.type.js';

/** Value of `entityType` in every Project. */
export const PROJECT = 'project';

export type ProjectAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'accountId'
  | 'salesOrderId'
  | 'contractId'
  | 'managerId'
  | 'status'
  | 'startDate'
  | 'endDate'
  | 'progressPercent'
  | 'budgetAmount'
  | 'actualCostAmount'
  | 'currency'
  | 'description';

/**
 * Work with a goal, a period and a budget, often for a customer
 */
export interface IProject extends BusinessModelItemEntityMetadata<ProjectAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Customer; empty for internal projects
   */
  accountId?: string;
  /**
   * Order that pays for it
   */
  salesOrderId?: string;
  /**
   * Contract to which it belongs
   */
  contractId?: string;
  /**
   * Employee who leads the project
   */
  managerId?: string;
  /**
   * State of the project
   */
  status: 'planned' | 'active' | 'on hold' | 'completed' | 'cancelled';
  /**
   * First day
   */
  startDate?: string;
  /**
   * Last day
   */
  endDate?: string;
  /**
   * How much is done
   */
  progressPercent?: number;
  /**
   * Planned cost
   */
  budgetAmount?: number;
  /**
   * Cost until now
   */
  actualCostAmount?: number;
  /**
   * Three-letter ISO 4217 code of a currency
   */
  currency: CurrencyCode;
  /**
   * Goal and scope
   */
  description?: string;
}

/**
 * Work with a goal, a period and a budget, often for a customer
 */
export class BusinessModelProjectEntity extends BusinessModelItemEntityMetadata<ProjectAttributeName> {
  override readonly entityType = PROJECT;
}
