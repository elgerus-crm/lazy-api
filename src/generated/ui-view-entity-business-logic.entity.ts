// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { UiEntity } from '@api/model/metadata/model/ui.entity.ts';
import type { EntityEventType } from './entity-event-type.type.js';
import type { UiEventType } from './ui-event-type.type.js';

/** Value of `entityType` in every UiViewEntityBusinessLogic. */
export const UI_VIEW_ENTITY_BUSINESS_LOGIC = 'ui_view_entity_business_logic';

export type UiViewEntityBusinessLogicAttributeName = EntityAttributeName | 'events' | 'uiEvents';

/**
 * A rule for an attribute, and the UI events that run it
 */
export interface IUiViewEntityBusinessLogic extends UiEntity<UiViewEntityBusinessLogicAttributeName> {
  /**
   * Business events that the UI events stand for
   */
  events: EntityEventType[];
  /**
   * A page sends only these UI events to the events endpoint
   */
  uiEvents: UiEventType[];
}

/**
 * A rule for an attribute, and the UI events that run it
 */
export class BusinessModelUiViewEntityBusinessLogicEntity extends UiEntity<UiViewEntityBusinessLogicAttributeName> {
  override readonly entityType = UI_VIEW_ENTITY_BUSINESS_LOGIC;
}
