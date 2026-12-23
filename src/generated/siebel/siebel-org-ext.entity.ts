// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelOrgExt. */
export const SIEBEL_ORG_EXT = 'siebel_org_ext';

export type SiebelOrgExtAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'parRowId'
  | 'location'
  | 'accountNumber'
  | 'accountType'
  | 'status'
  | 'parentAccountId'
  | 'primaryContactId'
  | 'primaryPositionId'
  | 'primaryAddressId'
  | 'businessUnitId'
  | 'mainPhone'
  | 'website'
  | 'currency'
  | 'isInternal'
  | 'isPartner'
  | 'createdAt';

/**
 * Accounts, divisions and organizations: every group that can be sold to, or that belongs to the own company
 */
export interface ISiebelOrgExt extends BusinessModelItemEntityMetadata<SiebelOrgExtAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Party that this row extends
   */
  parRowId: string;
  /**
   * Site, which tells accounts with the same name apart
   */
  location?: string;
  /**
   * Number of the account
   */
  accountNumber?: string;
  /**
   * Kind of account
   */
  accountType?: 'Customer' | 'Prospect' | 'Supplier' | 'Partner' | 'Division';
  /**
   * State of the account
   */
  status?: 'Active' | 'Candidate' | 'Inactive';
  /**
   * Account to which this one belongs
   */
  parentAccountId?: string;
  /**
   * Main contact
   */
  primaryContactId?: string;
  /**
   * Main position of the account team
   */
  primaryPositionId?: string;
  /**
   * Main address
   */
  primaryAddressId?: string;
  /**
   * Business unit that owns the account
   */
  businessUnitId?: string;
  /**
   * Main phone number
   */
  mainPhone?: string;
  /**
   * Address of the website
   */
  website?: string;
  /**
   * Usual currency
   */
  currency?: 'EUR' | 'USD' | 'GBP' | 'CHF';
  /**
   * Whether it belongs to the own company
   */
  isInternal?: boolean;
  /**
   * Whether it is a partner
   */
  isPartner?: boolean;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Accounts, divisions and organizations: every group that can be sold to, or that belongs to the own company
 */
export class BusinessModelSiebelOrgExtEntity extends BusinessModelItemEntityMetadata<SiebelOrgExtAttributeName> {
  override readonly entityType = SIEBEL_ORG_EXT;
}
