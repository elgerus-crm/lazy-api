// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';
import type { AccountStatus } from './account-status.type.js';
import type { IAddress } from './address.entity.js';

/** Value of `entityType` in every Account. */
export const ACCOUNT = 'account';

export type AccountAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'email'
  | 'status'
  | 'isActive'
  | 'createdAt'
  | 'phone'
  | 'employeeCount'
  | 'creditLimit'
  | 'tags'
  | 'address'
  | 'accountType'
  | 'industry'
  | 'website'
  | 'taxNumber'
  | 'parentAccountId'
  | 'ownerId';

/**
 * Company or person with whom the own company works: customer, prospect, supplier or partner
 */
export interface IAccount extends BusinessModelItemEntityMetadata<AccountAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Primary contact email address
   */
  email: string;
  /**
   * Lifecycle state of the account
   */
  status: AccountStatus;
  /**
   * Whether the account can currently be used
   */
  isActive: boolean;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt: string;
  /**
   * Contact phone number, or null if removed
   */
  phone?: string | null;
  /**
   * Number of employees
   */
  employeeCount?: number;
  /**
   * Maximum credit in euros
   */
  creditLimit?: number;
  /**
   * Labels used to classify the account
   */
  tags?: string[];
  /**
   * Postal address
   */
  address?: IAddress;
  /**
   * What the account is to the own company
   */
  accountType?: 'customer' | 'prospect' | 'supplier' | 'partner';
  /**
   * Main business of the account
   */
  industry?:
    | 'manufacturing'
    | 'retail'
    | 'logistics'
    | 'services'
    | 'agriculture'
    | 'public sector'
    | 'other';
  /**
   * Address of the website
   */
  website?: string;
  /**
   * Tax or VAT number
   */
  taxNumber?: string;
  /**
   * Account to which this one belongs
   */
  parentAccountId?: string;
  /**
   * Employee who is responsible
   */
  ownerId?: string;
}

/**
 * Company or person with whom the own company works: customer, prospect, supplier or partner
 */
export class BusinessModelAccountEntity extends BusinessModelItemEntityMetadata<AccountAttributeName> {
  override readonly entityType = ACCOUNT;
}
