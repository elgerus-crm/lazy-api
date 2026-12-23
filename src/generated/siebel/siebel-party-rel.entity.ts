// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelPartyRel. */
export const SIEBEL_PARTY_REL = 'siebel_party_rel';

export type SiebelPartyRelAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'partyId'
  | 'relatedPartyId'
  | 'relationType'
  | 'startDate'
  | 'endDate'
  | 'createdAt';

/**
 * Any other relationship between two parties
 */
export interface ISiebelPartyRel extends BusinessModelItemEntityMetadata<SiebelPartyRelAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * First party
   */
  partyId: string;
  /**
   * Second party
   */
  relatedPartyId: string;
  /**
   * What the second party is to the first
   */
  relationType?: 'Supplier' | 'Partner' | 'Subsidiary' | 'Household member';
  /**
   * First day
   */
  startDate?: string;
  /**
   * Last day
   */
  endDate?: string;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Any other relationship between two parties
 */
export class BusinessModelSiebelPartyRelEntity extends BusinessModelItemEntityMetadata<SiebelPartyRelAttributeName> {
  override readonly entityType = SIEBEL_PARTY_REL;
}
