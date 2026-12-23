// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';
import type { ViewItemType } from './view-item-type.type.js';

/** Value of `entityType` in every ViewItem. */
export const VIEW_ITEM = 'view_item';

export type ViewItemAttributeName =
  | EntityAttributeName
  | 'view'
  | 'uiElement'
  | 'objectItem'
  | 'openView'
  | 'itemType'
  | 'slotNumber';

/**
 * Table row that defines a part of a view
 */
export interface IViewItem extends BusinessModelItemEntityMetadata<ViewItemAttributeName> {
  /**
   * View that has the item
   */
  view: {
    /** @example "account-view" */
    id: string;
    /** @example "Account View" */
    name: string;
  };
  /**
   * Element that draws the item
   */
  uiElement: {
    /** @example "ui-element-003" */
    id: string;
    /** @example "AccountDetailsPanel" */
    name: string;
  };
  /**
   * Id of the linked item in the business object; left out for the main item
   */
  objectItem?: string;
  /**
   * View that opens a linked record; left out if its rows cannot be opened
   */
  openView?: {
    /** @example "contact-main-view" */
    id: string;
    /** @example "Contact" */
    name: string;
  };
  /**
   * A form if left out
   */
  itemType?: ViewItemType;
  /**
   * Number of the slot in the page template
   */
  slotNumber: number;
}

/**
 * Table row that defines a part of a view
 */
export class BusinessModelViewItemEntity extends BusinessModelItemEntityMetadata<ViewItemAttributeName> {
  override readonly entityType = VIEW_ITEM;
}
