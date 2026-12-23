// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

export type UiViewEntityAttributeChoicesAttributeName =
  EntityAttributeName | 'label' | 'isInactive' | 'isVisible';

/**
 * UI view choices
 */
export interface IUiViewEntityAttributeChoices extends BusinessModelItemEntityMetadata<UiViewEntityAttributeChoicesAttributeName> {
  label: string;
  isInactive: boolean;
  isVisible: boolean;
}

/**
 * UI view choices
 */
export class BusinessModelUiViewEntityAttributeChoicesEntity extends BusinessModelItemEntityMetadata<UiViewEntityAttributeChoicesAttributeName> {}
