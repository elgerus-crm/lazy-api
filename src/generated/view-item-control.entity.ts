// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';
import type { ControlType } from './control-type.type.js';
import type { UiViewItemControlRequired } from './ui-view-item-control-required.type.js';

/** Value of `entityType` in every ViewItemControl. */
export const VIEW_ITEM_CONTROL = 'view_item_control';

export type ViewItemControlAttributeName =
  EntityAttributeName | 'viewItem' | 'attributeName' | 'controlType' | 'label' | 'requiredLevel';

/**
 * Table row that defines a control of a view item
 */
export interface IViewItemControl extends BusinessModelItemEntityMetadata<ViewItemControlAttributeName> {
  /**
   * View item that has the control
   */
  viewItem: {
    /** @example "view-item-003" */
    id: string;
    /** @example "AccountDetails" */
    name: string;
  };
  /**
   * Entity attribute that the control edits
   */
  attributeName: string;
  /**
   * Kind of control that edits an attribute
   */
  controlType: ControlType;
  /**
   * Text next to the control; the attribute name if left out
   */
  label?: string;
  /**
   * Requirement level for a UI view item control
   */
  requiredLevel?: UiViewItemControlRequired;
}

/**
 * Table row that defines a control of a view item
 */
export class BusinessModelViewItemControlEntity extends BusinessModelItemEntityMetadata<ViewItemControlAttributeName> {
  override readonly entityType = VIEW_ITEM_CONTROL;
}
