// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelPostn. */
export const SIEBEL_POSTN = 'siebel_postn';

export type SiebelPostnAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'parRowId'
  | 'positionType'
  | 'parentPositionId'
  | 'divisionId'
  | 'primaryEmployeeId'
  | 'businessUnitId'
  | 'createdAt';

/**
 * Job in a division. Records belong to positions, so they stay when an employee leaves
 */
export interface ISiebelPostn extends BusinessModelItemEntityMetadata<SiebelPostnAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Party that this row extends
   */
  parRowId: string;
  /**
   * Kind of position
   */
  positionType?: 'Sales Manager' | 'Sales Representative' | 'Service Engineer' | 'Buyer';
  /**
   * Position to which this one reports
   */
  parentPositionId?: string;
  /**
   * Division that has the position
   */
  divisionId?: string;
  /**
   * Employee who mainly holds it
   */
  primaryEmployeeId?: string;
  /**
   * Business unit of the position
   */
  businessUnitId?: string;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Job in a division. Records belong to positions, so they stay when an employee leaves
 */
export class BusinessModelSiebelPostnEntity extends BusinessModelItemEntityMetadata<SiebelPostnAttributeName> {
  override readonly entityType = SIEBEL_POSTN;
}
