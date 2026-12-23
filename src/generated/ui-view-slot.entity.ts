// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { UiEntity } from '@api/model/metadata/model/ui.entity.ts';

/** Value of `entityType` in every UiViewSlot. */
export const UI_VIEW_SLOT = 'ui_view_slot';

export type UiViewSlotAttributeName =
  EntityAttributeName | 'slotNumber' | 'row' | 'column' | 'columnSpan';

/**
 * Place in the layout of a page
 */
export interface IUiViewSlot extends UiEntity<UiViewSlotAttributeName> {
  slotNumber: number;
  row: number;
  column: number;
  /**
   * Width of the slot; a row has 12 columns
   */
  columnSpan: number;
}

/**
 * Place in the layout of a page
 */
export class BusinessModelUiViewSlotEntity extends UiEntity<UiViewSlotAttributeName> {
  override readonly entityType = UI_VIEW_SLOT;
}
