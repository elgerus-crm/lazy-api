// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { UiEntity } from '@api/model/metadata/model/ui.entity.ts';
import type { IUiViewItemControl } from './ui-view-item-control.entity.js';

/** Value of `entityType` in every UiViewItem. */
export const UI_VIEW_ITEM = 'ui_view_item';

export type UiViewItemAttributeName =
  EntityAttributeName | 'controls' | 'isLoading' | 'isVisible' | 'isValid' | 'viewItemMode';

/**
 * A keyed UI view item and its controls
 */
export interface IUiViewItem extends UiEntity<UiViewItemAttributeName> {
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
