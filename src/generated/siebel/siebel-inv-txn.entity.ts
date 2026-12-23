// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelInvTxn. */
export const SIEBEL_INV_TXN = 'siebel_inv_txn';

export type SiebelInvTxnAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'transactionNumber'
  | 'transactionType'
  | 'productId'
  | 'sourceLocationId'
  | 'destinationLocationId'
  | 'orderItemId'
  | 'shipmentId'
  | 'quantity'
  | 'transactionDate'
  | 'createdAt';

/**
 * Movement of products between locations, conditions or availabilities
 */
export interface ISiebelInvTxn extends BusinessModelItemEntityMetadata<SiebelInvTxnAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Number of the transaction
   */
  transactionNumber?: string;
  /**
   * Kind of movement
   */
  transactionType: 'Receive' | 'Ship' | 'Transfer' | 'Adjustment';
  /**
   * Product
   */
  productId: string;
  /**
   * Place that the products leave
   */
  sourceLocationId?: string;
  /**
   * Place that the products reach
   */
  destinationLocationId?: string;
  /**
   * Order item that caused it
   */
  orderItemId?: string;
  /**
   * Shipment that contains it
   */
  shipmentId?: string;
  /**
   * Quantity
   */
  quantity: number;
  /**
   * Day of the movement
   */
  transactionDate: string;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Movement of products between locations, conditions or availabilities
 */
export class BusinessModelSiebelInvTxnEntity extends BusinessModelItemEntityMetadata<SiebelInvTxnAttributeName> {
  override readonly entityType = SIEBEL_INV_TXN;
}
