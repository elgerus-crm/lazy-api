// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelEmpPer. */
export const SIEBEL_EMP_PER = 'siebel_emp_per';

export type SiebelEmpPerAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'parRowId'
  | 'employmentStatus'
  | 'hireDate'
  | 'createdAt';

/**
 * Values of a person that only employees have
 */
export interface ISiebelEmpPer extends BusinessModelItemEntityMetadata<SiebelEmpPerAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Party that this row extends
   */
  parRowId: string;
  /**
   * State of the employment
   */
  employmentStatus?: 'Active' | 'On leave' | 'Terminated';
  /**
   * First day at the company
   */
  hireDate?: string;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Values of a person that only employees have
 */
export class BusinessModelSiebelEmpPerEntity extends BusinessModelItemEntityMetadata<SiebelEmpPerAttributeName> {
  override readonly entityType = SIEBEL_EMP_PER;
}
