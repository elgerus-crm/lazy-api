// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';
import type { Priority } from './priority.type.js';

/** Value of `entityType` in every SupportCase. */
export const SUPPORT_CASE = 'support_case';

export type SupportCaseAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'accountId'
  | 'contactId'
  | 'productId'
  | 'contractId'
  | 'assetId'
  | 'entitlementId'
  | 'ownerId'
  | 'caseType'
  | 'origin'
  | 'priority'
  | 'status'
  | 'dueDate'
  | 'resolvedDate'
  | 'description'
  | 'resolution'
  | 'createdAt';

/**
 * Question, problem or request of a customer
 */
export interface ISupportCase extends BusinessModelItemEntityMetadata<SupportCaseAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Customer
   */
  accountId: string;
  /**
   * Person who asked
   */
  contactId?: string;
  /**
   * Product in question
   */
  productId?: string;
  /**
   * Contract that covers the case
   */
  contractId?: string;
  /**
   * Installed product in question
   */
  assetId?: string;
  /**
   * Right to support that covers the case
   */
  entitlementId?: string;
  /**
   * Employee who is responsible
   */
  ownerId?: string;
  /**
   * Kind of case
   */
  caseType: 'question' | 'problem' | 'request';
  /**
   * How the customer contacted us
   */
  origin?: 'phone' | 'email' | 'web' | 'chat';
  /**
   * How urgent something is
   */
  priority: Priority;
  /**
   * State of the case
   */
  status: 'new' | 'in progress' | 'waiting' | 'resolved' | 'closed';
  /**
   * Day until which it must be solved
   */
  dueDate?: string;
  /**
   * Day on which it was solved
   */
  resolvedDate?: string;
  /**
   * What happened
   */
  description?: string;
  /**
   * How it was solved
   */
  resolution?: string;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt: string;
}

/**
 * Question, problem or request of a customer
 */
export class BusinessModelSupportCaseEntity extends BusinessModelItemEntityMetadata<SupportCaseAttributeName> {
  override readonly entityType = SUPPORT_CASE;
}
