// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { UiEntity } from '@api/model/metadata/model/ui.entity.ts';
import type { IUiViewEntityAttributeChoices } from './ui-view-entity-attribute-choices.entity.js';
import type { UiViewEntityAttributesTypes } from './ui-view-entity-attributes-types.type.js';
import type { IUiViewEntityBusinessLogic } from './ui-view-entity-business-logic.entity.js';

/** Value of `entityType` in every UiViewEntityAttributes. */
export const UI_VIEW_ENTITY_ATTRIBUTES = 'ui_view_entity_attributes';

export type UiViewEntityAttributesAttributeName =
  EntityAttributeName | 'value' | 'type' | 'choices' | 'hasMoreChoices' | 'businessLogic';

/**
 * UI view entity data
 */
export interface IUiViewEntityAttributes extends UiEntity<UiViewEntityAttributesAttributeName> {
  value: string;
  type: UiViewEntityAttributesTypes;
  /**
   * Options of a select field. A list row contains only the chosen one
   */
  choices?: IUiViewEntityAttributeChoices[];
  /**
   * Whether `choices` leaves some out, so that the user has to search for them
   */
  hasMoreChoices?: boolean;
  businessLogic: IUiViewEntityBusinessLogic[];
}

/**
 * UI view entity data
 */
export class BusinessModelUiViewEntityAttributesEntity extends UiEntity<UiViewEntityAttributesAttributeName> {
  override readonly entityType = UI_VIEW_ENTITY_ATTRIBUTES;
}
