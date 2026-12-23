// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';
import type { IUiViewEntityAttributeChoices } from './ui-view-entity-attribute-choices.entity.js';
import type { UiViewEntityAttributesTypes } from './ui-view-entity-attributes-types.type.js';
import type { IUiViewEntityBusinessLogic } from './ui-view-entity-business-logic.entity.js';

export type UiViewEntityAttributesAttributeName =
  EntityAttributeName | 'value' | 'type' | 'choices' | 'businessLogic';

/**
 * UI view entity data
 */
export interface IUiViewEntityAttributes extends BusinessModelItemEntityMetadata<UiViewEntityAttributesAttributeName> {
  value: string;
  type: UiViewEntityAttributesTypes;
  /**
   * Options of a selection; left out for other types
   */
  choices?: IUiViewEntityAttributeChoices[];
  businessLogic: IUiViewEntityBusinessLogic[];
}

/**
 * UI view entity data
 */
export class BusinessModelUiViewEntityAttributesEntity extends BusinessModelItemEntityMetadata<UiViewEntityAttributesAttributeName> {}
