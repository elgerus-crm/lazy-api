// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelProjRsrc. */
export const SIEBEL_PROJ_RSRC = 'siebel_proj_rsrc';

export type SiebelProjRsrcAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'projectId'
  | 'employeeId'
  | 'role'
  | 'plannedHours'
  | 'createdAt';

/**
 * Role in a project, and the person who has it
 */
export interface ISiebelProjRsrc extends BusinessModelItemEntityMetadata<SiebelProjRsrcAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Project
   */
  projectId: string;
  /**
   * Person who has the role
   */
  employeeId?: string;
  /**
   * Role
   */
  role: 'Project manager' | 'Engineer' | 'Consultant';
  /**
   * Expected work in hours
   */
  plannedHours?: number;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Role in a project, and the person who has it
 */
export class BusinessModelSiebelProjRsrcEntity extends BusinessModelItemEntityMetadata<SiebelProjRsrcAttributeName> {
  override readonly entityType = SIEBEL_PROJ_RSRC;
}
