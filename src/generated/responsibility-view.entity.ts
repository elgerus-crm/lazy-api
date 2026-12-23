// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every ResponsibilityView. */
export const RESPONSIBILITY_VIEW = 'responsibility_view';

export type ResponsibilityViewAttributeName = EntityAttributeName | 'responsibilityId' | 'viewId';

/**
 * View that the users with a responsibility can open
 */
export interface IResponsibilityView extends BusinessModelItemEntityMetadata<ResponsibilityViewAttributeName> {
  /**
   * Id of the responsibility
   */
  responsibilityId: string;
  /**
   * Id of the view; for a view of another data model, with its id in front, such as `siebel/contact-list-view`
   */
  viewId: string;
}

/**
 * View that the users with a responsibility can open
 */
export class BusinessModelResponsibilityViewEntity extends BusinessModelItemEntityMetadata<ResponsibilityViewAttributeName> {
  override readonly entityType = RESPONSIBILITY_VIEW;
}
