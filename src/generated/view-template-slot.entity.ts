// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every ViewTemplateSlot. */
export const VIEW_TEMPLATE_SLOT = 'view_template_slot';

export type ViewTemplateSlotAttributeName =
  EntityAttributeName | 'template' | 'slotNumber' | 'row' | 'column' | 'columnSpan';

/**
 * Table row that places a numbered slot in a page template
 */
export interface IViewTemplateSlot extends BusinessModelItemEntityMetadata<ViewTemplateSlotAttributeName> {
  /**
   * Page template that has the slot
   */
  template: {
    /** @example "account-view-template" */
    id: string;
    /** @example "Account View Template" */
    name: string;
  };
  /**
   * Number of the slot in its template
   */
  slotNumber: number;
  /**
   * Row of the slot
   */
  row: number;
  /**
   * First column of the slot
   */
  column: number;
  /**
   * Number of columns that the slot takes, out of 12
   */
  columnSpan: number;
}

/**
 * Table row that places a numbered slot in a page template
 */
export class BusinessModelViewTemplateSlotEntity extends BusinessModelItemEntityMetadata<ViewTemplateSlotAttributeName> {
  override readonly entityType = VIEW_TEMPLATE_SLOT;
}
