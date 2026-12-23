// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelAsset. */
export const SIEBEL_ASSET = 'siebel_asset';

export type SiebelAssetAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'assetNumber'
  | 'serialNumber'
  | 'productId'
  | 'accountId'
  | 'contactId'
  | 'parentAssetId'
  | 'rootAssetId'
  | 'warrantyId'
  | 'status'
  | 'installedDate'
  | 'quantity'
  | 'createdAt';

/**
 * Single product that a customer has, often with a serial number
 */
export interface ISiebelAsset extends BusinessModelItemEntityMetadata<SiebelAssetAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Number of the asset
   */
  assetNumber: string;
  /**
   * Number of this single piece
   */
  serialNumber?: string;
  /**
   * Product
   */
  productId: string;
  /**
   * Account that has it
   */
  accountId?: string;
  /**
   * Person who has it
   */
  contactId?: string;
  /**
   * Asset of which it is a part
   */
  parentAssetId?: string;
  /**
   * Top of the hierarchy of assets
   */
  rootAssetId?: string;
  /**
   * Warranty
   */
  warrantyId?: string;
  /**
   * State of the asset
   */
  status?: 'Active' | 'Inactive' | 'Defective';
  /**
   * Day of the installation
   */
  installedDate?: string;
  /**
   * Quantity, if it has no serial number
   */
  quantity?: number;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Single product that a customer has, often with a serial number
 */
export class BusinessModelSiebelAssetEntity extends BusinessModelItemEntityMetadata<SiebelAssetAttributeName> {
  override readonly entityType = SIEBEL_ASSET;
}
