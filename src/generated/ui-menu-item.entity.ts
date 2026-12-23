// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { UiEntity } from '@api/model/metadata/model/ui.entity.ts';

/** Value of `entityType` in every UiMenuItem. */
export const UI_MENU_ITEM = 'ui_menu_item';

export type UiMenuItemAttributeName =
  EntityAttributeName | 'area' | 'group' | 'recordViewId' | 'model';

/**
 * Entry of the menu, which opens a view
 */
export interface IUiMenuItem extends UiEntity<UiMenuItemAttributeName> {
  /**
   * Whether the view shows business data or a system table
   */
  area: 'business' | 'system';
  /**
   * Title in the menu under which the view is listed
   */
  group?: string;
  /**
   * Id of the view that opens a record of this list, if there is one
   */
  recordViewId?: string;
  /**
   * The other data model that has the view; left out for the model of the application
   */
  model?: {
    /** @example "siebel" */
    id: string;
    /** @example "Siebel" */
    name: string;
  };
}

/**
 * Entry of the menu, which opens a view
 */
export class BusinessModelUiMenuItemEntity extends UiEntity<UiMenuItemAttributeName> {
  override readonly entityType = UI_MENU_ITEM;
}
