// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every View. */
export const VIEW = 'view';

export type ViewAttributeName =
  | EntityAttributeName
  | 'description'
  | 'object'
  | 'viewType'
  | 'isInMenu'
  | 'menuGroup'
  | 'viewUiTemplate';

/**
 * Table row that defines a view
 */
export interface IView extends BusinessModelItemEntityMetadata<ViewAttributeName> {
  /**
   * Purpose of the view
   */
  description?: string;
  /**
   * Business object that the view shows
   */
  object?: {
    /** @example "account-object" */
    id: string;
    /** @example "Account" */
    name: string;
  };
  /**
   * Default layout for this entity view
   */
  viewType?: 'list' | 'main';
  /**
   * Whether the menu shows the view; true if left out
   */
  isInMenu?: boolean;
  /**
   * Title in the menu under which the view is listed; without a title if left out
   */
  menuGroup?: string;
  /**
   * Page template of the view
   */
  viewUiTemplate: {
    /** @example "account-view-template" */
    id: string;
    /** @example "Account View Template" */
    name: string;
  };
}

/**
 * Table row that defines a view
 */
export class BusinessModelViewEntity extends BusinessModelItemEntityMetadata<ViewAttributeName> {
  override readonly entityType = VIEW;
}
