import type { BaseEntity } from '../model/entity.entity.metadata.ts';
import type { UiViewItemControl } from './ui.view.item.control.ts';

export type UiViewItemControls = Record<string, UiViewItemControl>;
export type UiViewItemMode = 'ENABLED' | 'DISABLED';

export interface UiViewItem extends BaseEntity {
  controls: UiViewItemControls;
  isLoading?: boolean;
  isVisible?: boolean;
  isValid?: boolean;
  viewItemMode: UiViewItemMode;
}
