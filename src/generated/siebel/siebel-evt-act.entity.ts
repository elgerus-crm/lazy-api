// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelEvtAct. */
export const SIEBEL_EVT_ACT = 'siebel_evt_act';

export type SiebelEvtActAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'activityType'
  | 'status'
  | 'priority'
  | 'plannedDate'
  | 'completedDate'
  | 'ownerId'
  | 'accountId'
  | 'contactId'
  | 'opportunityId'
  | 'leadId'
  | 'serviceRequestId'
  | 'assetId'
  | 'projectId'
  | 'description'
  | 'createdAt';

/**
 * Tasks, calls, meetings and visits, for every other record
 */
export interface ISiebelEvtAct extends BusinessModelItemEntityMetadata<SiebelEvtActAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Kind of activity
   */
  activityType: 'Call - Outbound' | 'Call - Inbound' | 'Meeting' | 'Field Visit' | 'To Do';
  /**
   * State of the activity
   */
  status?: 'Not Started' | 'In Progress' | 'Done' | 'Cancelled';
  /**
   * How urgent it is
   */
  priority?: '1-ASAP' | '2-High' | '3-Medium' | '4-Low';
  /**
   * Planned day
   */
  plannedDate?: string;
  /**
   * Day on which it was done
   */
  completedDate?: string;
  /**
   * Employee who is responsible
   */
  ownerId?: string;
  /**
   * Account
   */
  accountId?: string;
  /**
   * Person who takes part
   */
  contactId?: string;
  /**
   * Opportunity
   */
  opportunityId?: string;
  /**
   * Lead
   */
  leadId?: string;
  /**
   * Service request
   */
  serviceRequestId?: string;
  /**
   * Asset
   */
  assetId?: string;
  /**
   * Project
   */
  projectId?: string;
  /**
   * Contents or result
   */
  description?: string;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Tasks, calls, meetings and visits, for every other record
 */
export class BusinessModelSiebelEvtActEntity extends BusinessModelItemEntityMetadata<SiebelEvtActAttributeName> {
  override readonly entityType = SIEBEL_EVT_ACT;
}
