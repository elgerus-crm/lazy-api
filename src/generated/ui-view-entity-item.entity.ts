// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';
import type { IUiViewEntityAttributes } from './ui-view-entity-attributes.entity.js';

export type UiViewEntityItemAttributeName =
  EntityAttributeName | 'uiAttributes' | 'isEditable' | 'isInactive';

/**
 * UI view entity data
 */
export interface IUiViewEntityItem extends BusinessModelItemEntityMetadata<UiViewEntityItemAttributeName> {
  uiAttributes: IUiViewEntityAttributes[];
  isEditable: boolean;
  isInactive: boolean;
}

/**
 * UI view entity data
 */
export class BusinessModelUiViewEntityItemEntity extends BusinessModelItemEntityMetadata<UiViewEntityItemAttributeName> {}
