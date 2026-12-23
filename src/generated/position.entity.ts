// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every Position. */
export const POSITION = 'position';

export type PositionAttributeName = EntityAttributeName | 'description';

/**
 * Position that a user has
 */
export interface IPosition extends BusinessModelItemEntityMetadata<PositionAttributeName> {
  /**
   * What it is for
   */
  description?: string;
}

/**
 * Position that a user has
 */
export class BusinessModelPositionEntity extends BusinessModelItemEntityMetadata<PositionAttributeName> {
  override readonly entityType = POSITION;
}
