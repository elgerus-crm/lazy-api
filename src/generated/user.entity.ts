// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';
import type { UserRole } from './user-role.type.js';

/** Value of `entityType` in every User. */
export const USER = 'user';

export type UserAttributeName = EntityAttributeName | 'login' | 'role';

/**
 * Person who may sign in
 */
export interface IUser extends BusinessModelItemEntityMetadata<UserAttributeName> {
  /**
   * GitHub username when the user was added
   */
  login: string;
  /**
   * Only administrators may manage the system tables
   */
  role: UserRole;
}

/**
 * Person who may sign in
 */
export class BusinessModelUserEntity extends BusinessModelItemEntityMetadata<UserAttributeName> {
  override readonly entityType = USER;
}
