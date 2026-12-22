import type { BaseEntity } from '../model/entity.entity.metadata.ts';
import type { UiViewItem } from './ui.view.item.ts';

export type UiViewItems = Record<string, UiViewItem>;

export interface UiView extends BaseEntity {
  viewItems: UiViewItems;
  loading: boolean;
}
