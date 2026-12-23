// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';
import type { CurrencyCode } from './currency-code.type.js';

/** Value of `entityType` in every Contract. */
export const CONTRACT = 'contract';

export type ContractAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'accountId'
  | 'contactId'
  | 'salesOrderId'
  | 'ownerId'
  | 'contractType'
  | 'status'
  | 'startDate'
  | 'endDate'
  | 'billingFrequency'
  | 'amount'
  | 'currency'
  | 'isAutoRenewed'
  | 'description';

/**
 * Agreement with an account over a period, such as a subscription
 */
export interface IContract extends BusinessModelItemEntityMetadata<ContractAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Other party
   */
  accountId: string;
  /**
   * Person who signed
   */
  contactId?: string;
  /**
   * Order that started the contract
   */
  salesOrderId?: string;
  /**
   * Employee who is responsible
   */
  ownerId?: string;
  /**
   * Kind of contract
   */
  contractType: 'service' | 'subscription' | 'maintenance' | 'framework';
  /**
   * State of the contract
   */
  status: 'draft' | 'active' | 'expired' | 'terminated';
  /**
   * First day
   */
  startDate: string;
  /**
   * Last day; empty if open-ended
   */
  endDate?: string;
  /**
   * How often an invoice is sent
   */
  billingFrequency?: 'once' | 'monthly' | 'quarterly' | 'yearly';
  /**
   * Value of one billing period without tax
   */
  amount?: number;
  /**
   * Three-letter ISO 4217 code of a currency
   */
  currency: CurrencyCode;
  /**
   * Whether it continues after the last day
   */
  isAutoRenewed?: boolean;
  /**
   * What was agreed
   */
  description?: string;
}

/**
 * Agreement with an account over a period, such as a subscription
 */
export class BusinessModelContractEntity extends BusinessModelItemEntityMetadata<ContractAttributeName> {
  override readonly entityType = CONTRACT;
}
