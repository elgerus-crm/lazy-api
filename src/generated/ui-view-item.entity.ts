// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';
import type { IUiViewItemControl } from './ui-view-item-control.entity.js';

export type UiViewItemAttributeName =
  EntityAttributeName | 'controls' | 'isLoading' | 'isVisible' | 'isValid' | 'viewItemMode';

/**
 * A keyed UI view item and its controls
 */
export interface IUiViewItem extends BusinessModelItemEntityMetadata<UiViewItemAttributeName> {
  controls: Record<string, IUiViewItemControl>;
  isLoading?: boolean;
  isVisible?: boolean;
  isValid?: boolean;
  viewItemMode: 'ENABLED' | 'DISABLED';
}

/**
 * A keyed UI view item and its controls
 */
export class BusinessModelUiViewItemEntity extends BusinessModelItemEntityMetadata<UiViewItemAttributeName> {}
