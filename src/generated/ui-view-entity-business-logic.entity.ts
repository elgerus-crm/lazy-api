// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';
import type { ValidationEvents } from './validation-events.type.js';

export type UiViewEntityBusinessLogicAttributeName = EntityAttributeName | 'events';

/**
 * UI attribute business logic
 */
export interface IUiViewEntityBusinessLogic extends BusinessModelItemEntityMetadata<UiViewEntityBusinessLogicAttributeName> {
  events: ValidationEvents[];
}

/**
 * UI attribute business logic
 */
export class BusinessModelUiViewEntityBusinessLogicEntity extends BusinessModelItemEntityMetadata<UiViewEntityBusinessLogicAttributeName> {}
