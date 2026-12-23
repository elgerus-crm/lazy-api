// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';
import type { AccountStatus } from './account-status.type.js';
import type { IAddress } from './address.entity.js';

/** Value of `entityType` in every Account. */
export const ACCOUNT = 'account';

export type AccountAttributeName =
  | EntityAttributeName
  | 'email'
  | 'status'
  | 'isActive'
  | 'createdAt'
  | 'phone'
  | 'employeeCount'
  | 'creditLimit'
  | 'tags'
  | 'address';

/**
 * Customer account that owns entities
 */
export interface IAccount extends BusinessModelItemEntityMetadata<AccountAttributeName> {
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
}

/**
 * Customer account that owns entities
 */
export class BusinessModelAccountEntity extends BusinessModelItemEntityMetadata<AccountAttributeName> {
  override readonly entityType = ACCOUNT;
}
