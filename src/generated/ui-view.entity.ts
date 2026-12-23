// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';
import type { IUiViewEntity } from './ui-view-entity.entity.js';
import type { IUiViewItem } from './ui-view-item.entity.js';

export type UiViewAttributeName = EntityAttributeName | 'entityObject' | 'viewItems' | 'loading';

/**
 * UI view with its loading state and keyed view items
 */
export interface IUiView extends BusinessModelItemEntityMetadata<UiViewAttributeName> {
  entityObject: Record<string, IUiViewEntity>;
  viewItems: Record<string, IUiViewItem>;
  loading: boolean;
}

/**
 * UI view with its loading state and keyed view items
 */
export class BusinessModelUiViewEntity extends BusinessModelItemEntityMetadata<UiViewAttributeName> {}
