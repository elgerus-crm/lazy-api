// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { UiEntity } from '@api/model/metadata/model/ui.entity.ts';
import type { IUiViewEntity } from './ui-view-entity.entity.js';
import type { IUiViewItem } from './ui-view-item.entity.js';

/** Value of `entityType` in every UiView. */
export const UI_VIEW = 'ui_view';

export type UiViewAttributeName = EntityAttributeName | 'entityObject' | 'viewItems' | 'loading';

/**
 * UI view with its loading state and keyed view items
 */
export interface IUiView extends UiEntity<UiViewAttributeName> {
  entityObject: Record<string, IUiViewEntity>;
  viewItems: Record<string, IUiViewItem>;
  loading: boolean;
}

/**
 * UI view with its loading state and keyed view items
 */
export class BusinessModelUiViewEntity extends UiEntity<UiViewAttributeName> {
  override readonly entityType = UI_VIEW;
}
