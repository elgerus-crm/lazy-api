// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelShipment. */
export const SIEBEL_SHIPMENT = 'siebel_shipment';

export type SiebelShipmentAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'shipmentNumber'
  | 'orderId'
  | 'sourceLocationId'
  | 'status'
  | 'shippedDate'
  | 'carrier'
  | 'trackingNumber'
  | 'createdAt';

/**
 * Products of an order that travel together
 */
export interface ISiebelShipment extends BusinessModelItemEntityMetadata<SiebelShipmentAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Number of the shipment
   */
  shipmentNumber: string;
  /**
   * Order that is delivered
   */
  orderId: string;
  /**
   * Place from which it leaves
   */
  sourceLocationId?: string;
  /**
   * State of the shipment
   */
  status?: 'Planned' | 'Shipped' | 'Received';
  /**
   * Day on which it left
   */
  shippedDate?: string;
  /**
   * Company that transports it
   */
  carrier?: string;
  /**
   * Number with which the carrier finds it
   */
  trackingNumber?: string;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Products of an order that travel together
 */
export class BusinessModelSiebelShipmentEntity extends BusinessModelItemEntityMetadata<SiebelShipmentAttributeName> {
  override readonly entityType = SIEBEL_SHIPMENT;
}
