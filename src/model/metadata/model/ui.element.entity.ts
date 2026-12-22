import type { BusinessModelItemEntityMetadata } from './business.model.item.metadata.ts';
import type { EntityAttributeName } from './entity.entity.metadata.ts';

export type UiElementAttribute = EntityAttributeName | 'webTemplateName';

export interface UiElementMetadata extends BusinessModelItemEntityMetadata<UiElementAttribute> {
  webTemplateName: string;
}

export type BusinessModelUiElementEntity = BusinessModelItemEntityMetadata<UiElementAttribute>;
