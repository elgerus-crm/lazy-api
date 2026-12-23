// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every Responsibility. */
export const RESPONSIBILITY = 'responsibility';

export type ResponsibilityAttributeName = EntityAttributeName | 'description';

/**
 * Responsibility that a user has
 */
export interface IResponsibility extends BusinessModelItemEntityMetadata<ResponsibilityAttributeName> {
  /**
   * What it is for
   */
  description?: string;
}

/**
 * Responsibility that a user has
 */
export class BusinessModelResponsibilityEntity extends BusinessModelItemEntityMetadata<ResponsibilityAttributeName> {
  override readonly entityType = RESPONSIBILITY;
}
