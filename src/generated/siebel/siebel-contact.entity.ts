// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelContact. */
export const SIEBEL_CONTACT = 'siebel_contact';

export type SiebelContactAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'parRowId'
  | 'firstName'
  | 'lastName'
  | 'accountId'
  | 'primaryPositionId'
  | 'jobTitle'
  | 'email'
  | 'workPhone'
  | 'mobilePhone'
  | 'isEmployee'
  | 'createdAt';

/**
 * People: contacts at accounts, and also employees
 */
export interface ISiebelContact extends BusinessModelItemEntityMetadata<SiebelContactAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Party that this row extends
   */
  parRowId: string;
  /**
   * First name
   */
  firstName: string;
  /**
   * Last name
   */
  lastName: string;
  /**
   * Main account of the person
   */
  accountId?: string;
  /**
   * Main position that an employee holds
   */
  primaryPositionId?: string;
  /**
   * Title of the job
   */
  jobTitle?: string;
  /**
   * Email address
   */
  email?: string;
  /**
   * Business phone number
   */
  workPhone?: string;
  /**
   * Mobile phone number
   */
  mobilePhone?: string;
  /**
   * Whether the person works for the own company
   */
  isEmployee?: boolean;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * People: contacts at accounts, and also employees
 */
export class BusinessModelSiebelContactEntity extends BusinessModelItemEntityMetadata<SiebelContactAttributeName> {
  override readonly entityType = SIEBEL_CONTACT;
}
