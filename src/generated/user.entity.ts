// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every User. */
export const USER = 'user';

export type UserAttributeName =
  EntityAttributeName | 'login' | 'role' | 'organizationId' | 'positionId' | 'responsibilityId';

/**
 * Person who may sign in
 */
export interface IUser extends BusinessModelItemEntityMetadata<UserAttributeName> {
  /**
   * GitHub username when the user was added
   */
  login: string;
  /**
   * Id of the role. Only `administrator` may manage the system tables
   */
  role: string;
  /**
   * Id of the organization
   */
  organizationId: string;
  /**
   * Id of the position
   */
  positionId: string;
  /**
   * Id of the responsibility
   */
  responsibilityId: string;
}

/**
 * Person who may sign in
 */
export class BusinessModelUserEntity extends BusinessModelItemEntityMetadata<UserAttributeName> {
  override readonly entityType = USER;
}
