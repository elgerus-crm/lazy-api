// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';
import type { Priority } from './priority.type.js';

/** Value of `entityType` in every Activity. */
export const ACTIVITY = 'activity';

export type ActivityAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'activityType'
  | 'status'
  | 'priority'
  | 'dueDate'
  | 'completedDate'
  | 'durationMinutes'
  | 'ownerId'
  | 'accountId'
  | 'contactId'
  | 'leadId'
  | 'opportunityId'
  | 'supportCaseId'
  | 'assetId'
  | 'description';

/**
 * Task, call, meeting, email or note about another record
 */
export interface IActivity extends BusinessModelItemEntityMetadata<ActivityAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Kind of activity
   */
  activityType: 'task' | 'call' | 'meeting' | 'email' | 'note';
  /**
   * State of the activity
   */
  status: 'planned' | 'completed' | 'cancelled';
  /**
   * How urgent something is
   */
  priority: Priority;
  /**
   * Day on which it is planned
   */
  dueDate?: string;
  /**
   * Day on which it was done
   */
  completedDate?: string;
  /**
   * Duration in minutes
   */
  durationMinutes?: number;
  /**
   * Employee who is responsible
   */
  ownerId?: string;
  /**
   * Account that it is about
   */
  accountId?: string;
  /**
   * Person who takes part
   */
  contactId?: string;
  /**
   * Lead that it is about
   */
  leadId?: string;
  /**
   * Opportunity that it is about
   */
  opportunityId?: string;
  /**
   * Case that it is about
   */
  supportCaseId?: string;
  /**
   * Installed product that it is about
   */
  assetId?: string;
  /**
   * Contents or result
   */
  description?: string;
}

/**
 * Task, call, meeting, email or note about another record
 */
export class BusinessModelActivityEntity extends BusinessModelItemEntityMetadata<ActivityAttributeName> {
  override readonly entityType = ACTIVITY;
}
