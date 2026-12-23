// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { UiEntity } from '@api/model/metadata/model/ui.entity.ts';
import type { IUiViewEntityItem } from './ui-view-entity-item.entity.js';

/** Value of `entityType` in every UiViewEntity. */
export const UI_VIEW_ENTITY = 'ui_view_entity';

export type UiViewEntityAttributeName = EntityAttributeName | 'uiEntityItems' | 'total' | 'loading';

/**
 * UI view entity data
 */
export interface IUiViewEntity extends UiEntity<UiViewEntityAttributeName> {
  uiEntityItems: IUiViewEntityItem[];
  /**
   * Number of all matching records; only in lists
   */
  total?: number;
  loading?: boolean;
}

/**
 * UI view entity data
 */
export class BusinessModelUiViewEntityEntity extends UiEntity<UiViewEntityAttributeName> {
  override readonly entityType = UI_VIEW_ENTITY;
}
