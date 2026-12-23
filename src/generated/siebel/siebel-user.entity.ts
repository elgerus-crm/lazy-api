// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelUser. */
export const SIEBEL_USER = 'siebel_user';

export type SiebelUserAttributeName =
  EntityAttributeName | 'ownerOrganizationId' | 'parRowId' | 'login' | 'createdAt';

/**
 * Login of a person in Siebel. Example data only; it does not give access to this application
 */
export interface ISiebelUser extends BusinessModelItemEntityMetadata<SiebelUserAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Party that this row extends
   */
  parRowId: string;
  /**
   * Name for signing in to Siebel
   */
  login: string;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Login of a person in Siebel. Example data only; it does not give access to this application
 */
export class BusinessModelSiebelUserEntity extends BusinessModelItemEntityMetadata<SiebelUserAttributeName> {
  override readonly entityType = SIEBEL_USER;
}
