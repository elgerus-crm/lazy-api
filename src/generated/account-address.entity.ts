// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every AccountAddress. */
export const ACCOUNT_ADDRESS = 'account_address';

export type AccountAddressAttributeName =
  EntityAttributeName | 'ownerOrganizationId' | 'accountId' | 'addressId';

/**
 * Joins an account and an address
 */
export interface IAccountAddress extends BusinessModelItemEntityMetadata<AccountAddressAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Id of the account
   */
  accountId: string;
  /**
   * Id of the address
   */
  addressId: string;
}

/**
 * Joins an account and an address
 */
export class BusinessModelAccountAddressEntity extends BusinessModelItemEntityMetadata<AccountAddressAttributeName> {
  override readonly entityType = ACCOUNT_ADDRESS;
}
