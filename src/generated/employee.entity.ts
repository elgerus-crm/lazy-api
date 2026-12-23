// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every Employee. */
export const EMPLOYEE = 'employee';

export type EmployeeAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'email'
  | 'jobTitle'
  | 'department'
  | 'phone'
  | 'managerId'
  | 'isActive';

/**
 * Person who works for the own company; owner of records. Not the same as a user who signs in
 */
export interface IEmployee extends BusinessModelItemEntityMetadata<EmployeeAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Business email address
   */
  email: string;
  /**
   * Title of the job
   */
  jobTitle?: string;
  /**
   * Part of the company
   */
  department?:
    | 'management'
    | 'sales'
    | 'marketing'
    | 'service'
    | 'purchasing'
    | 'logistics'
    | 'finance'
    | 'projects';
  /**
   * Business phone number
   */
  phone?: string;
  /**
   * Employee to whom this one reports
   */
  managerId?: string;
  /**
   * Whether the person still works here
   */
  isActive?: boolean;
}

/**
 * Person who works for the own company; owner of records. Not the same as a user who signs in
 */
export class BusinessModelEmployeeEntity extends BusinessModelItemEntityMetadata<EmployeeAttributeName> {
  override readonly entityType = EMPLOYEE;
}
