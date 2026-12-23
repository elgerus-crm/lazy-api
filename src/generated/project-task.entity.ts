// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';
import type { Priority } from './priority.type.js';

/** Value of `entityType` in every ProjectTask. */
export const PROJECT_TASK = 'project_task';

export type ProjectTaskAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'projectId'
  | 'assigneeId'
  | 'status'
  | 'priority'
  | 'startDate'
  | 'dueDate'
  | 'estimatedHours'
  | 'actualHours'
  | 'progressPercent'
  | 'description';

/**
 * Part of the work in a project
 */
export interface IProjectTask extends BusinessModelItemEntityMetadata<ProjectTaskAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Project that has the task
   */
  projectId: string;
  /**
   * Employee who does the work
   */
  assigneeId?: string;
  /**
   * State of the task
   */
  status: 'open' | 'in progress' | 'review' | 'completed' | 'cancelled';
  /**
   * How urgent something is
   */
  priority: Priority;
  /**
   * First day
   */
  startDate?: string;
  /**
   * Last day
   */
  dueDate?: string;
  /**
   * Planned hours
   */
  estimatedHours?: number;
  /**
   * Hours until now
   */
  actualHours?: number;
  /**
   * How much is done
   */
  progressPercent?: number;
  /**
   * What must be done
   */
  description?: string;
}

/**
 * Part of the work in a project
 */
export class BusinessModelProjectTaskEntity extends BusinessModelItemEntityMetadata<ProjectTaskAttributeName> {
  override readonly entityType = PROJECT_TASK;
}
