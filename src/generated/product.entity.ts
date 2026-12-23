// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';
import type { CurrencyCode } from './currency-code.type.js';

/** Value of `entityType` in every Product. */
export const PRODUCT = 'product';

export type ProductAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'sku'
  | 'productCategoryId'
  | 'productType'
  | 'status'
  | 'unit'
  | 'salesPrice'
  | 'costPrice'
  | 'currency'
  | 'taxPercent'
  | 'supplierId'
  | 'isStocked'
  | 'minimumStock'
  | 'weightKg'
  | 'barcode'
  | 'description';

/**
 * Good or service that is bought or sold
 */
export interface IProduct extends BusinessModelItemEntityMetadata<ProductAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Own article number
   */
  sku: string;
  /**
   * Group of the product
   */
  productCategoryId?: string;
  /**
   * Kind of product
   */
  productType: 'goods' | 'service' | 'subscription';
  /**
   * Whether it can be sold
   */
  status: 'draft' | 'active' | 'discontinued';
  /**
   * Unit of all quantities
   */
  unit: 'piece' | 'set' | 'kg' | 'metre' | 'hour' | 'month';
  /**
   * Price without tax, if no price list applies
   */
  salesPrice?: number;
  /**
   * Cost of one unit
   */
  costPrice?: number;
  /**
   * Three-letter ISO 4217 code of a currency
   */
  currency: CurrencyCode;
  /**
   * Usual tax rate
   */
  taxPercent?: number;
  /**
   * Account from which it is usually bought
   */
  supplierId?: string;
  /**
   * Whether its stock is counted
   */
  isStocked?: boolean;
  /**
   * Order again below this quantity
   */
  minimumStock?: number;
  /**
   * Weight of one unit in kilograms
   */
  weightKg?: number;
  /**
   * Number under the barcode
   */
  barcode?: string;
  /**
   * Text for offers
   */
  description?: string;
}

/**
 * Good or service that is bought or sold
 */
export class BusinessModelProductEntity extends BusinessModelItemEntityMetadata<ProductAttributeName> {
  override readonly entityType = PRODUCT;
}
