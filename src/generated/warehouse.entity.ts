// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every Warehouse. */
export const WAREHOUSE = 'warehouse';

export type WarehouseAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'code'
  | 'warehouseType'
  | 'addressId'
  | 'managerId'
  | 'isActive';

/**
 * Place where products are stored
 */
export interface IWarehouse extends BusinessModelItemEntityMetadata<WarehouseAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Short name
   */
  code: string;
  /**
   * What it is used for
   */
  warehouseType: 'main' | 'store' | 'transit' | 'returns';
  /**
   * Where it is
   */
  addressId?: string;
  /**
   * Employee who is responsible
   */
  managerId?: string;
  /**
   * Whether it is in use
   */
  isActive?: boolean;
}

/**
 * Place where products are stored
 */
export class BusinessModelWarehouseEntity extends BusinessModelItemEntityMetadata<WarehouseAttributeName> {
  override readonly entityType = WAREHOUSE;
}
