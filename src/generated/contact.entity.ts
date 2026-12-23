// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every Contact. */
export const CONTACT = 'contact';

export type ContactAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'accountId'
  | 'email'
  | 'phone'
  | 'role'
  | 'isPrimary';

/**
 * Person linked to an account
 */
export interface IContact extends BusinessModelItemEntityMetadata<ContactAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Id of the account that owns the contact
   */
  accountId: string;
  email: string;
  phone?: string | null;
  role?: string;
  isPrimary?: boolean;
}

/**
 * Person linked to an account
 */
export class BusinessModelContactEntity extends BusinessModelItemEntityMetadata<ContactAttributeName> {
  override readonly entityType = CONTACT;
}
