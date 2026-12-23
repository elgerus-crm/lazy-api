// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every Asset. */
export const ASSET = 'asset';

export type AssetAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'accountId'
  | 'contactId'
  | 'productId'
  | 'parentAssetId'
  | 'salesOrderId'
  | 'addressId'
  | 'serialNumber'
  | 'status'
  | 'installedDate'
  | 'warrantyEndDate'
  | 'description';

/**
 * Product that is installed at a customer, often with a serial number
 */
export interface IAsset extends BusinessModelItemEntityMetadata<AssetAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Customer who has the product
   */
  accountId: string;
  /**
   * Person who is responsible at the customer
   */
  contactId?: string;
  /**
   * Product that is installed
   */
  productId: string;
  /**
   * Asset to which this one is connected
   */
  parentAssetId?: string;
  /**
   * Order with which it was sold
   */
  salesOrderId?: string;
  /**
   * Where it is installed
   */
  addressId?: string;
  /**
   * Number of this single piece
   */
  serialNumber?: string;
  /**
   * State of the asset
   */
  status: 'planned' | 'installed' | 'defective' | 'returned' | 'retired';
  /**
   * Day of the installation
   */
  installedDate?: string;
  /**
   * Last day of the warranty
   */
  warrantyEndDate?: string;
  /**
   * Notes for the service
   */
  description?: string;
}

/**
 * Product that is installed at a customer, often with a serial number
 */
export class BusinessModelAssetEntity extends BusinessModelItemEntityMetadata<AssetAttributeName> {
  override readonly entityType = ASSET;
}
