// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every Shipment. */
export const SHIPMENT = 'shipment';

export type ShipmentAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'salesOrderId'
  | 'warehouseId'
  | 'addressId'
  | 'status'
  | 'plannedDate'
  | 'shippedDate'
  | 'deliveredDate'
  | 'carrier'
  | 'trackingNumber'
  | 'weightKg';

/**
 * Products that leave a warehouse together for a customer
 */
export interface IShipment extends BusinessModelItemEntityMetadata<ShipmentAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Order that is delivered
   */
  salesOrderId: string;
  /**
   * Warehouse from which the products leave
   */
  warehouseId?: string;
  /**
   * Address of the delivery
   */
  addressId?: string;
  /**
   * State of the shipment
   */
  status: 'planned' | 'packed' | 'shipped' | 'delivered' | 'cancelled';
  /**
   * Day on which it should leave
   */
  plannedDate: string;
  /**
   * Day on which it left
   */
  shippedDate?: string;
  /**
   * Day on which it arrived
   */
  deliveredDate?: string;
  /**
   * Company that transports it
   */
  carrier?: string;
  /**
   * Number with which the carrier finds it
   */
  trackingNumber?: string;
  /**
   * Weight in kilograms
   */
  weightKg?: number;
}

/**
 * Products that leave a warehouse together for a customer
 */
export class BusinessModelShipmentEntity extends BusinessModelItemEntityMetadata<ShipmentAttributeName> {
  override readonly entityType = SHIPMENT;
}
