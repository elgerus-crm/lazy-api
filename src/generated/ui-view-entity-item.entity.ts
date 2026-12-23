// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { UiEntity } from '@api/model/metadata/model/ui.entity.ts';
import type { IUiViewEntityAttributes } from './ui-view-entity-attributes.entity.js';

/** Value of `entityType` in every UiViewEntityItem. */
export const UI_VIEW_ENTITY_ITEM = 'ui_view_entity_item';

export type UiViewEntityItemAttributeName =
  EntityAttributeName | 'uiAttributes' | 'isEditable' | 'isInactive';

/**
 * UI view entity data
 */
export interface IUiViewEntityItem extends UiEntity<UiViewEntityItemAttributeName> {
  uiAttributes: IUiViewEntityAttributes[];
  isEditable: boolean;
  isInactive: boolean;
}

/**
 * UI view entity data
 */
export class BusinessModelUiViewEntityItemEntity extends UiEntity<UiViewEntityItemAttributeName> {
  override readonly entityType = UI_VIEW_ENTITY_ITEM;
}
