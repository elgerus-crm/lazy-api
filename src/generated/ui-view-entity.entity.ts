// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';
import type { IUiViewEntityItem } from './ui-view-entity-item.entity.js';

export type UiViewEntityAttributeName = EntityAttributeName | 'uiEntityItems' | 'loading';

/**
 * UI view entity data
 */
export interface IUiViewEntity extends BusinessModelItemEntityMetadata<UiViewEntityAttributeName> {
  uiEntityItems: IUiViewEntityItem[];
  loading?: boolean;
}

/**
 * UI view entity data
 */
export class BusinessModelUiViewEntityEntity extends BusinessModelItemEntityMetadata<UiViewEntityAttributeName> {}
