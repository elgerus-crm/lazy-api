// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every Address. */
export const ADDRESS = 'address';

export type AddressAttributeName =
  EntityAttributeName | 'ownerOrganizationId' | 'street' | 'city' | 'postalCode' | 'country';

/**
 * Postal address
 */
export interface IAddress extends BusinessModelItemEntityMetadata<AddressAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  street: string;
  city: string;
  postalCode?: string;
  /**
   * Two-letter ISO 3166-1 country code
   */
  country: string;
}

/**
 * Postal address
 */
export class BusinessModelAddressEntity extends BusinessModelItemEntityMetadata<AddressAttributeName> {
  override readonly entityType = ADDRESS;
}
