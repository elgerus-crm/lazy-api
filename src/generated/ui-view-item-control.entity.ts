// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { UiEntity } from '@api/model/metadata/model/ui.entity.ts';
import type { ControlType } from './control-type.type.js';
import type { UiViewItemControlRequired } from './ui-view-item-control-required.type.js';

/** Value of `entityType` in every UiViewItemControl. */
export const UI_VIEW_ITEM_CONTROL = 'ui_view_item_control';

export type UiViewItemControlAttributeName =
  | EntityAttributeName
  | 'label'
  | 'attributeName'
  | 'controlType'
  | 'valueType'
  | 'isSortable'
  | 'isVisible'
  | 'isDisabled'
  | 'isDirty'
  | 'requiredLevel';

/**
 * UI control metadata for a view item
 */
export interface IUiViewItemControl extends UiEntity<UiViewItemControlAttributeName> {
  label: string;
  /**
   * Id of the entity attribute that this control edits
   */
  attributeName: string;
  /**
   * Kind of control that edits an attribute
   */
  controlType: ControlType;
  /**
   * How the values are compared in a filter
   */
  valueType?: 'string' | 'number' | 'boolean' | 'date';
  /**
   * Whether a list can be sorted by this field
   */
  isSortable?: boolean;
  isVisible?: boolean;
  isDisabled?: boolean;
  isDirty?: boolean;
  /**
   * Requirement level for a UI view item control
   */
  requiredLevel?: UiViewItemControlRequired;
}

/**
 * UI control metadata for a view item
 */
export class BusinessModelUiViewItemControlEntity extends UiEntity<UiViewItemControlAttributeName> {
  override readonly entityType = UI_VIEW_ITEM_CONTROL;
}
