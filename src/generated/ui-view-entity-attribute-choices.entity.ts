// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { UiEntity } from '@api/model/metadata/model/ui.entity.ts';

/** Value of `entityType` in every UiViewEntityAttributeChoices. */
export const UI_VIEW_ENTITY_ATTRIBUTE_CHOICES = 'ui_view_entity_attribute_choices';

export type UiViewEntityAttributeChoicesAttributeName =
  EntityAttributeName | 'label' | 'isInactive' | 'isVisible';

/**
 * UI view choices
 */
export interface IUiViewEntityAttributeChoices extends UiEntity<UiViewEntityAttributeChoicesAttributeName> {
  label: string;
  isInactive: boolean;
  isVisible: boolean;
}

/**
 * UI view choices
 */
export class BusinessModelUiViewEntityAttributeChoicesEntity extends UiEntity<UiViewEntityAttributeChoicesAttributeName> {
  override readonly entityType = UI_VIEW_ENTITY_ATTRIBUTE_CHOICES;
}
