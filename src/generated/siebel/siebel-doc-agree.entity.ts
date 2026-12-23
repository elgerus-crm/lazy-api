// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelDocAgree. */
export const SIEBEL_DOC_AGREE = 'siebel_doc_agree';

export type SiebelDocAgreeAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'agreementNumber'
  | 'agreementType'
  | 'accountId'
  | 'contactId'
  | 'paymentTermId'
  | 'status'
  | 'validFrom'
  | 'validUntil'
  | 'currency'
  | 'createdAt';

/**
 * Contract with an account, such as a service agreement
 */
export interface ISiebelDocAgree extends BusinessModelItemEntityMetadata<SiebelDocAgreeAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Number of the agreement
   */
  agreementNumber: string;
  /**
   * Kind of agreement
   */
  agreementType: 'Service Agreement' | 'Sales Agreement' | 'Subscription';
  /**
   * Account
   */
  accountId: string;
  /**
   * Person who signed
   */
  contactId?: string;
  /**
   * When to pay
   */
  paymentTermId?: string;
  /**
   * State of the agreement
   */
  status?: 'In Progress' | 'Current' | 'Expired' | 'Cancelled';
  /**
   * First day
   */
  validFrom: string;
  /**
   * Last day
   */
  validUntil?: string;
  /**
   * Currency of all amounts
   */
  currency?: 'EUR' | 'USD' | 'GBP' | 'CHF';
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Contract with an account, such as a service agreement
 */
export class BusinessModelSiebelDocAgreeEntity extends BusinessModelItemEntityMetadata<SiebelDocAgreeAttributeName> {
  override readonly entityType = SIEBEL_DOC_AGREE;
}
