// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelParty. */
export const SIEBEL_PARTY = 'siebel_party';

export type SiebelPartyAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'partyType'
  | 'partyUid'
  | 'parentPartyId'
  | 'isRootParty'
  | 'createdAt';

/**
 * Base of all people and groups; other party tables extend it
 */
export interface ISiebelParty extends BusinessModelItemEntityMetadata<SiebelPartyAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Kind of party
   */
  partyType: 'Person' | 'Organization' | 'Position' | 'Household' | 'AccessGroup' | 'UserList';
  /**
   * Unique number of the party
   */
  partyUid: string;
  /**
   * Party to which this one belongs
   */
  parentPartyId?: string;
  /**
   * Whether it is the top of a hierarchy
   */
  isRootParty?: boolean;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Base of all people and groups; other party tables extend it
 */
export class BusinessModelSiebelPartyEntity extends BusinessModelItemEntityMetadata<SiebelPartyAttributeName> {
  override readonly entityType = SIEBEL_PARTY;
}
