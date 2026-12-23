// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelProdInt. */
export const SIEBEL_PROD_INT = 'siebel_prod_int';

export type SiebelProdIntAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'partNumber'
  | 'productType'
  | 'unit'
  | 'productLineId'
  | 'categoryId'
  | 'vendorId'
  | 'isSold'
  | 'isServicePart'
  | 'description'
  | 'createdAt';

/**
 * Goods and services of the own company
 */
export interface ISiebelProdInt extends BusinessModelItemEntityMetadata<SiebelProdIntAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Article number
   */
  partNumber: string;
  /**
   * Kind of product
   */
  productType: 'Product' | 'Service' | 'Subscription';
  /**
   * Unit of all quantities
   */
  unit?: 'Each' | 'Hour' | 'Month';
  /**
   * Main product line
   */
  productLineId?: string;
  /**
   * Main category in a catalog
   */
  categoryId?: string;
  /**
   * Account that supplies it
   */
  vendorId?: string;
  /**
   * Whether it can be sold
   */
  isSold?: boolean;
  /**
   * Whether it is a service
   */
  isServicePart?: boolean;
  /**
   * Text for offers
   */
  description?: string;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Goods and services of the own company
 */
export class BusinessModelSiebelProdIntEntity extends BusinessModelItemEntityMetadata<SiebelProdIntAttributeName> {
  override readonly entityType = SIEBEL_PROD_INT;
}
