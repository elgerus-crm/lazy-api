// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { UiEntity } from '@api/model/metadata/model/ui.entity.ts';
import type { ValidationEvents } from './validation-events.type.js';

/** Value of `entityType` in every UiViewEntityBusinessLogic. */
export const UI_VIEW_ENTITY_BUSINESS_LOGIC = 'ui_view_entity_business_logic';

export type UiViewEntityBusinessLogicAttributeName = EntityAttributeName | 'events';

/**
 * UI attribute business logic
 */
export interface IUiViewEntityBusinessLogic extends UiEntity<UiViewEntityBusinessLogicAttributeName> {
  events: ValidationEvents[];
}

/**
 * UI attribute business logic
 */
export class BusinessModelUiViewEntityBusinessLogicEntity extends UiEntity<UiViewEntityBusinessLogicAttributeName> {
  override readonly entityType = UI_VIEW_ENTITY_BUSINESS_LOGIC;
}
