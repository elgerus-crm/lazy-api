// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every Organization. */
export const ORGANIZATION = 'organization';

export type OrganizationAttributeName =
  EntityAttributeName | 'description' | 'parentOrganizationId';

/**
 * Organization that users and records belong to. Organizations form a tree
 */
export interface IOrganization extends BusinessModelItemEntityMetadata<OrganizationAttributeName> {
  /**
   * What it is for
   */
  description?: string;
  /**
   * Id of the organization above this one, whose users also see the records of this one
   */
  parentOrganizationId?: string;
}

/**
 * Organization that users and records belong to. Organizations form a tree
 */
export class BusinessModelOrganizationEntity extends BusinessModelItemEntityMetadata<OrganizationAttributeName> {
  override readonly entityType = ORGANIZATION;
}
