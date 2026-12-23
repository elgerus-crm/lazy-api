// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelCampCon. */
export const SIEBEL_CAMP_CON = 'siebel_camp_con';

export type SiebelCampConAttributeName =
  EntityAttributeName | 'ownerOrganizationId' | 'sourceId' | 'contactId' | 'outcome' | 'createdAt';

/**
 * Person whom a campaign addresses
 */
export interface ISiebelCampCon extends BusinessModelItemEntityMetadata<SiebelCampConAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Campaign
   */
  sourceId: string;
  /**
   * Person
   */
  contactId: string;
  /**
   * Result of the contact
   */
  outcome?: 'Interested' | 'Not interested' | 'No answer';
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Person whom a campaign addresses
 */
export class BusinessModelSiebelCampConEntity extends BusinessModelItemEntityMetadata<SiebelCampConAttributeName> {
  override readonly entityType = SIEBEL_CAMP_CON;
}
