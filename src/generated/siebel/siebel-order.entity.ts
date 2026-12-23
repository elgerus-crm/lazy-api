// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelOrder. */
export const SIEBEL_ORDER = 'siebel_order';

export type SiebelOrderAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'orderNumber'
  | 'revision'
  | 'orderTypeId'
  | 'accountId'
  | 'contactId'
  | 'quoteId'
  | 'opportunityId'
  | 'serviceRequestId'
  | 'billingAddressId'
  | 'shippingAddressId'
  | 'paymentTermId'
  | 'status'
  | 'orderDate'
  | 'requestedShipDate'
  | 'currency'
  | 'createdAt';

/**
 * Sales orders, service orders, purchase orders and returns; the type tells them apart
 */
export interface ISiebelOrder extends BusinessModelItemEntityMetadata<SiebelOrderAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Number of the order
   */
  orderNumber: string;
  /**
   * Version of the order
   */
  revision?: number;
  /**
   * Kind of order
   */
  orderTypeId: string;
  /**
   * Customer, or supplier of a purchase order
   */
  accountId: string;
  /**
   * Person who ordered
   */
  contactId?: string;
  /**
   * Quote that was accepted
   */
  quoteId?: string;
  /**
   * Opportunity that was won
   */
  opportunityId?: string;
  /**
   * Service request that needs it
   */
  serviceRequestId?: string;
  /**
   * Address for the invoice
   */
  billingAddressId?: string;
  /**
   * Address for the delivery
   */
  shippingAddressId?: string;
  /**
   * When to pay
   */
  paymentTermId?: string;
  /**
   * State of the order
   */
  status?: 'Pending' | 'Open' | 'Shipped' | 'Closed' | 'Cancelled';
  /**
   * Date of the order
   */
  orderDate: string;
  /**
   * Day on which it should leave
   */
  requestedShipDate?: string;
  /**
   * Currency of all amounts
   */
  currency?: 'EUR' | 'USD' | 'GBP' | 'CHF';
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Sales orders, service orders, purchase orders and returns; the type tells them apart
 */
export class BusinessModelSiebelOrderEntity extends BusinessModelItemEntityMetadata<SiebelOrderAttributeName> {
  override readonly entityType = SIEBEL_ORDER;
}
