// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every Role. */
export const ROLE = 'role';

export type RoleAttributeName = EntityAttributeName | 'description';

/**
 * What a user may do. Only the role `administrator` gives rights
 */
export interface IRole extends BusinessModelItemEntityMetadata<RoleAttributeName> {
  /**
   * What it is for
   */
  description?: string;
}

/**
 * What a user may do. Only the role `administrator` gives rights
 */
export class BusinessModelRoleEntity extends BusinessModelItemEntityMetadata<RoleAttributeName> {
  override readonly entityType = ROLE;
}
