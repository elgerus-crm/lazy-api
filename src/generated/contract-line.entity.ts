// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every ContractLine. */
export const CONTRACT_LINE = 'contract_line';

export type ContractLineAttributeName =
  | EntityAttributeName
  | 'ownerOrganizationId'
  | 'contractId'
  | 'productId'
  | 'assetId'
  | 'quantity'
  | 'unitPrice'
  | 'discountPercent'
  | 'lineAmount';

/**
 * Product or service in a contract
 */
export interface IContractLine extends BusinessModelItemEntityMetadata<ContractLineAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Contract that has the line
   */
  contractId: string;
  /**
   * Product or service
   */
  productId: string;
  /**
   * Installed product that is covered
   */
  assetId?: string;
  /**
   * Quantity in one billing period
   */
  quantity: number;
  /**
   * Price of one unit without tax
   */
  unitPrice: number;
  /**
   * Discount on the price
   */
  discountPercent?: number;
  /**
   * Quantity times price, less the discount, without tax
   */
  lineAmount?: number;
}

/**
 * Product or service in a contract
 */
export class BusinessModelContractLineEntity extends BusinessModelItemEntityMetadata<ContractLineAttributeName> {
  override readonly entityType = CONTRACT_LINE;
}
