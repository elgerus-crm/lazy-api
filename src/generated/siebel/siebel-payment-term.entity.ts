// Generated from openapi.yaml by `npm run generate`. Do not edit.

import type { EntityAttributeName } from '@api/model/metadata/model/entity.entity.metadata.ts';
import { BusinessModelItemEntityMetadata } from '@api/model/metadata/model/business.model.item.metadata.ts';

/** Value of `entityType` in every SiebelPaymentTerm. */
export const SIEBEL_PAYMENT_TERM = 'siebel_payment_term';

export type SiebelPaymentTermAttributeName =
  EntityAttributeName | 'ownerOrganizationId' | 'numberOfDays' | 'description' | 'createdAt';

/**
 * When an amount must be paid
 */
export interface ISiebelPaymentTerm extends BusinessModelItemEntityMetadata<SiebelPaymentTermAttributeName> {
  /**
   * Id of the organization that owns the record; the server sets it
   */
  ownerOrganizationId: string;
  /**
   * Days until the payment
   */
  numberOfDays: number;
  /**
   * Text for documents
   */
  description?: string;
  /**
   * Creation date and time, assigned by the server
   */
  createdAt?: string;
}

/**
 * When an amount must be paid
 */
export class BusinessModelSiebelPaymentTermEntity extends BusinessModelItemEntityMetadata<SiebelPaymentTermAttributeName> {
  override readonly entityType = SIEBEL_PAYMENT_TERM;
}
