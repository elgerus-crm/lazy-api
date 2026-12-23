// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every StockMovement. */
export const STOCK_MOVEMENT = 'stock_movement';

export type StockMovementAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'productId'
  | 'movementType'
  | 'quantity'
  | 'movementDate'
  | 'sourceWarehouseId'
  | 'targetWarehouseId'
  | 'salesOrderId'
  | 'purchaseOrderId'
  | 'shipmentId'
  | 'reason';

/**
 * Change of a stock level, such as a receipt or a delivery
 */
export interface IStockMovement extends BusinessModelItemEntityMetadata<StockMovementAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Product
   */
  productId: string;
  /**
   * Kind of movement
   */
  movementType: 'receipt' | 'delivery' | 'transfer' | 'adjustment';
  /**
   * Moved quantity; only adjustments can be negative
   */
  quantity: number;
  /**
   * Day of the movement
   */
  movementDate: string;
  /**
   * Warehouse that the product leaves
   */
  sourceWarehouseId?: string;
  /**
   * Warehouse that the product reaches
   */
  targetWarehouseId?: string;
  /**
   * Order that is delivered
   */
  salesOrderId?: string;
  /**
   * Order that arrives
   */
  purchaseOrderId?: string;
  /**
   * Shipment that contains the products
   */
  shipmentId?: string;
  /**
   * Why the stock was moved
   */
  reason?: string;
}

/**
 * Change of a stock level, such as a receipt or a delivery
 */
export class BusinessModelStockMovementEntity extends BusinessModelItemEntityMetadata<StockMovementAttributeName> {
  override readonly entityType = STOCK_MOVEMENT;
}
