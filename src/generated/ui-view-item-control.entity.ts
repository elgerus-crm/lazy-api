// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';
import type { UiViewItemControlRequired } from './ui-view-item-control-required.type.js';

export type UiViewItemControlAttributeName =
  | EntityAttributeName
  | 'label'
  | 'attributeName'
  | 'isVisible'
  | 'isDisabled'
  | 'isDirty'
  | 'requiredLevel';

/**
 * UI control metadata for a view item
 */
export interface IUiViewItemControl extends BusinessModelItemEntityMetadata<UiViewItemControlAttributeName> {
  label: string;
  /**
   * Id of the entity attribute that this control edits
   */
  attributeName: string;
  isVisible?: boolean;
  isDisabled?: boolean;
  isDirty?: boolean;
  /**
   * Requirement level for a UI view item control
   */
  requiredLevel?: UiViewItemControlRequired;
}

/**
 * UI control metadata for a view item
 */
export class BusinessModelUiViewItemControlEntity extends BusinessModelItemEntityMetadata<UiViewItemControlAttributeName> {}
