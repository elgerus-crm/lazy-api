// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { UiEntity } from '@api/model/metadata/model/ui.entity.ts';
import type { IUiViewEntity } from './ui-view-entity.entity.js';
import type { IUiViewItem } from './ui-view-item.entity.js';
import type { IUiViewSlot } from './ui-view-slot.entity.js';

/** Value of `entityType` in every UiView. */
export const UI_VIEW = 'ui_view';

export type UiViewAttributeName =
  | EntityAttributeName
  | 'entityObject'
  | 'viewType'
  | 'canCreate'
  | 'canDelete'
  | 'isMetadata'
  | 'slots'
  | 'viewItems'
  | 'loading';

/**
 * UI view with its loading state and keyed view items
 */
export interface IUiView extends UiEntity<UiViewAttributeName> {
  entityObject: Record<string, IUiViewEntity>;
  /**
   * Whether the view starts with a list of records or shows one record
   */
  viewType: 'list' | 'main';
  /**
   * Whether the forms of the view have every field that a new record needs
   */
  canCreate: boolean;
  /**
   * Whether the shown record can be deleted; false if the view shows no record or a list
   */
  canDelete: boolean;
  /**
   * Whether the view edits a table that describes the screens, which is saved in a way of its own; false if left out
   */
  isMetadata?: boolean;
  /**
   * Layout of the page, ordered by row and column
   */
  slots: IUiViewSlot[];
  viewItems: Record<string, IUiViewItem>;
  loading: boolean;
}

/**
 * UI view with its loading state and keyed view items
 */
export class BusinessModelUiViewEntity extends UiEntity<UiViewAttributeName> {
  override readonly entityType = UI_VIEW;
}
