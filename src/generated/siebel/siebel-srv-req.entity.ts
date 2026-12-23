// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelSrvReq. */
export const SIEBEL_SRV_REQ = 'siebel_srv_req';

export type SiebelSrvReqAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'requestNumber'
  | 'accountId'
  | 'contactId'
  | 'assetId'
  | 'productId'
  | 'agreementId'
  | 'entitlementId'
  | 'ownerId'
  | 'area'
  | 'severity'
  | 'priority'
  | 'status'
  | 'subStatus'
  | 'closedDate'
  | 'description'
  | 'createdAt';

/**
 * Question or problem of a customer, handled through activities
 */
export interface ISiebelSrvReq extends BusinessModelItemEntityMetadata<SiebelSrvReqAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Number of the request
   */
  requestNumber: string;
  /**
   * Customer
   */
  accountId: string;
  /**
   * Person who reported it
   */
  contactId?: string;
  /**
   * Installed product in question
   */
  assetId?: string;
  /**
   * Product in question
   */
  productId?: string;
  /**
   * Agreement that covers it
   */
  agreementId?: string;
  /**
   * Right to support that was used
   */
  entitlementId?: string;
  /**
   * Employee who is responsible
   */
  ownerId?: string;
  /**
   * Topic
   */
  area?: 'Installation' | 'Repair' | 'Usage' | 'Billing';
  /**
   * Effect on the customer
   */
  severity?: '1-Critical' | '2-High' | '3-Medium' | '4-Low';
  /**
   * How urgent it is
   */
  priority?: '1-ASAP' | '2-High' | '3-Medium' | '4-Low';
  /**
   * State of the request
   */
  status?: 'Open' | 'Pending' | 'Closed' | 'Cancelled';
  /**
   * Detail of the state
   */
  subStatus?: 'Unassigned' | 'Assigned' | 'Waiting on customer' | 'Resolved';
  /**
   * Day on which it was closed
   */
  closedDate?: string;
  /**
   * What happened
   */
  description?: string;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Question or problem of a customer, handled through activities
 */
export class BusinessModelSiebelSrvReqEntity extends BusinessModelItemEntityMetadata<SiebelSrvReqAttributeName> {
  override readonly entityType = SIEBEL_SRV_REQ;
}
