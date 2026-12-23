// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelOrderType. */
export const SIEBEL_ORDER_TYPE = 'siebel_order_type';

export type SiebelOrderTypeAttributeName =
  EntityAttributeName | 'ownerOrganizationId' | 'category' | 'createdAt';

/**
 * Kind of order, such as a purchase order
 */
export interface ISiebelOrderType extends BusinessModelItemEntityMetadata<SiebelOrderTypeAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Group to which the type belongs
   */
  category: 'Sales Order' | 'Service Order' | 'Purchase Order' | 'Return Order';
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * Kind of order, such as a purchase order
 */
export class BusinessModelSiebelOrderTypeEntity extends BusinessModelItemEntityMetadata<SiebelOrderTypeAttributeName> {
  override readonly entityType = SIEBEL_ORDER_TYPE;
}
