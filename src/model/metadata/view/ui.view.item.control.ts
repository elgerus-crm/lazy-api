import type { BaseEntity } from '../model/entity.entity.metadata.ts';

export type UiViewItemControlRequired = 'REQUIRED' | 'RECOMMENDED';

export interface UiViewItemControl extends BaseEntity {
  label: string;
  isVisible?: boolean;
  isDisabled?: boolean;
  isDirty?: boolean;
  requiredLevel?: UiViewItemControl;
}
