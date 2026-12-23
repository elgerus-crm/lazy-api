// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelAddrPer. */
export const SIEBEL_ADDR_PER = 'siebel_addr_per';

export type SiebelAddrPerAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'partyId'
  | 'street'
  | 'city'
  | 'postalCode'
  | 'state'
  | 'country'
  | 'createdAt';

/**
 * Addresses of people and, in the industry applications, of accounts
 */
export interface ISiebelAddrPer extends BusinessModelItemEntityMetadata<SiebelAddrPerAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Party that has the address
   */
  partyId?: string;
  /**
   * Street and number
   */
  street: string;
  /**
   * City
   */
  city: string;
  /**
   * Postal code
   */
  postalCode?: string;
  /**
   * State or province
   */
  state?: string;
  /**
   * Country
   */
  country: string;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Addresses of people and, in the industry applications, of accounts
 */
export class BusinessModelSiebelAddrPerEntity extends BusinessModelItemEntityMetadata<SiebelAddrPerAttributeName> {
  override readonly entityType = SIEBEL_ADDR_PER;
}
