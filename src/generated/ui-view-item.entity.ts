// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { UiEntity } from '@api/model/metadata/model/ui.entity.ts';
import type { IUiViewItemControl } from './ui-view-item-control.entity.js';
import type { ViewItemType } from './view-item-type.type.js';

/** Value of `entityType` in every UiViewItem. */
export const UI_VIEW_ITEM = 'ui_view_item';

export type UiViewItemAttributeName =
  | EntityAttributeName
  | 'itemType'
  | 'slotNumber'
  | 'objectItem'
  | 'openView'
  | 'parentField'
  | 'canLink'
  | 'controls'
  | 'isLoading'
  | 'isVisible'
  | 'isValid'
  | 'viewItemMode';

/**
 * A keyed UI view item and its controls
 */
export interface IUiViewItem extends UiEntity<UiViewItemAttributeName> {
  /**
   * Shows the fields of one record, or several records in rows
   */
  itemType: ViewItemType;
  /**
   * Number of the slot in which the item is placed
   */
  slotNumber: number;
  /**
   * Id of the linked item that is shown; left out for the main record
   */
  objectItem?: string;
  /**
   * Id of the view that opens a row of a list; left out if its rows cannot be opened
   */
  openView?: string;
  /**
   * Field with the id of the main record, if a new linked record can be created in `openView`
   */
  parentField?: string;
  /**
   * Whether existing records can be linked to the main record, and links removed
   */
  canLink?: boolean;
  controls: Record<string, IUiViewItemControl>;
  isLoading?: boolean;
  isVisible?: boolean;
  isValid?: boolean;
  viewItemMode: 'ENABLED' | 'DISABLED';
}

/**
 * A keyed UI view item and its controls
 */
export class BusinessModelUiViewItemEntity extends UiEntity<UiViewItemAttributeName> {
  override readonly entityType = UI_VIEW_ITEM;
}
