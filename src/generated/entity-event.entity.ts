// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';
import type { EntityEventType } from './entity-event-type.type.js';
import type { UiEventType } from './ui-event-type.type.js';

/** Value of `entityType` in every EntityEvent. */
export const ENTITY_EVENT = 'entity_event';

export type EntityEventAttributeName =
  EntityAttributeName | 'targetEntity' | 'targetField' | 'uiEvents' | 'event' | 'rule' | 'order';

/**
 * Table row that says when a rule runs
 */
export interface IEntityEvent extends BusinessModelItemEntityMetadata<EntityEventAttributeName> {
  /**
   * Entity type that the rule checks
   */
  targetEntity: string;
  /**
   * Runs the rule only for this field; left out for the whole entity
   */
  targetField?: string;
  /**
   * UI events that run the rule; empty if it runs only when saving
   */
  uiEvents: UiEventType[];
  /**
   * Business event that runs rules
   */
  event: EntityEventType;
  /**
   * Name of the rule in the code
   */
  rule: string;
  /**
   * Rules with a lower number run first
   */
  order: number;
}

/**
 * Table row that says when a rule runs
 */
export class BusinessModelEntityEventEntity extends BusinessModelItemEntityMetadata<EntityEventAttributeName> {
  override readonly entityType = ENTITY_EVENT;
}
