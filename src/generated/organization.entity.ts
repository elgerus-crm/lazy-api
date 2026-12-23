// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every Organization. */
export const ORGANIZATION = 'organization';

export type OrganizationAttributeName = EntityAttributeName | 'description';

/**
 * Organization that users belong to
 */
export interface IOrganization extends BusinessModelItemEntityMetadata<OrganizationAttributeName> {
  /**
   * What it is for
   */
  description?: string;
}

/**
 * Organization that users belong to
 */
export class BusinessModelOrganizationEntity extends BusinessModelItemEntityMetadata<OrganizationAttributeName> {
  override readonly entityType = ORGANIZATION;
}
