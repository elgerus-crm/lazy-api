// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelCtlg. */
export const SIEBEL_CTLG = 'siebel_ctlg';

export type SiebelCtlgAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'catalogType'
  | 'version'
  | 'startDate'
  | 'createdAt';

/**
 * Collection of product categories for customers or employees
 */
export interface ISiebelCtlg extends BusinessModelItemEntityMetadata<SiebelCtlgAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * For whom it is
   */
  catalogType?: 'Customer' | 'Partner' | 'Internal';
  /**
   * Version of the catalog
   */
  version?: number;
  /**
   * First day
   */
  startDate?: string;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Collection of product categories for customers or employees
 */
export class BusinessModelSiebelCtlgEntity extends BusinessModelItemEntityMetadata<SiebelCtlgAttributeName> {
  override readonly entityType = SIEBEL_CTLG;
}
