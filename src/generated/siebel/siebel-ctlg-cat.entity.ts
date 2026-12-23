// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelCtlgCat. */
export const SIEBEL_CTLG_CAT = 'siebel_ctlg_cat';

export type SiebelCtlgCatAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'catalogId'
  | 'parentCategoryId'
  | 'endDate'
  | 'createdAt';

/**
 * Group of products in a catalog
 */
export interface ISiebelCtlgCat extends BusinessModelItemEntityMetadata<SiebelCtlgCatAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Catalog that has the category
   */
  catalogId: string;
  /**
   * Larger category
   */
  parentCategoryId?: string;
  /**
   * Last day
   */
  endDate?: string;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Group of products in a catalog
 */
export class BusinessModelSiebelCtlgCatEntity extends BusinessModelItemEntityMetadata<SiebelCtlgCatAttributeName> {
  override readonly entityType = SIEBEL_CTLG_CAT;
}
