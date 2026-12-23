// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelPartyPer. */
export const SIEBEL_PARTY_PER = 'siebel_party_per';

export type SiebelPartyPerAttributeName =
  EntityAttributeName | 'ownerOrganizationId' | 'partyId' | 'personId' | 'createdAt';

/**
 * Joins parties and their people where access rights matter, such as an account and its contacts
 */
export interface ISiebelPartyPer extends BusinessModelItemEntityMetadata<SiebelPartyPerAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Party that has the member
   */
  partyId: string;
  /**
   * Party of the person
   */
  personId: string;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Joins parties and their people where access rights matter, such as an account and its contacts
 */
export class BusinessModelSiebelPartyPerEntity extends BusinessModelItemEntityMetadata<SiebelPartyPerAttributeName> {
  override readonly entityType = SIEBEL_PARTY_PER;
}
