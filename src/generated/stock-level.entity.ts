// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every StockLevel. */
export const STOCK_LEVEL = 'stock_level';

export type StockLevelAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'productId'
  | 'warehouseId'
  | 'onHandQuantity'
  | 'reservedQuantity'
  | 'orderedQuantity'
  | 'availableQuantity';

/**
 * Quantity of a product in a warehouse
 */
export interface IStockLevel extends BusinessModelItemEntityMetadata<StockLevelAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Product
   */
  productId: string;
  /**
   * Warehouse
   */
  warehouseId: string;
  /**
   * Quantity in the warehouse
   */
  onHandQuantity: number;
  /**
   * Quantity that is promised to customers
   */
  reservedQuantity?: number;
  /**
   * Quantity that suppliers will deliver
   */
  orderedQuantity?: number;
  /**
   * On hand less reserved
   */
  availableQuantity?: number;
}

/**
 * Quantity of a product in a warehouse
 */
export class BusinessModelStockLevelEntity extends BusinessModelItemEntityMetadata<StockLevelAttributeName> {
  override readonly entityType = STOCK_LEVEL;
}
