// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelWrntyCvrg. */
export const SIEBEL_WRNTY_CVRG = 'siebel_wrnty_cvrg';

export type SiebelWrntyCvrgAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'warrantyType'
  | 'durationMonths'
  | 'providerId'
  | 'description'
  | 'createdAt';

/**
 * Conditions under which defects are repaired free of charge
 */
export interface ISiebelWrntyCvrg extends BusinessModelItemEntityMetadata<SiebelWrntyCvrgAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * What limits the warranty
   */
  warrantyType?: 'Date' | 'Usage';
  /**
   * Months after the installation
   */
  durationMonths?: number;
  /**
   * Organization that gives the warranty
   */
  providerId?: string;
  /**
   * What is covered
   */
  description?: string;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Conditions under which defects are repaired free of charge
 */
export class BusinessModelSiebelWrntyCvrgEntity extends BusinessModelItemEntityMetadata<SiebelWrntyCvrgAttributeName> {
  override readonly entityType = SIEBEL_WRNTY_CVRG;
}
