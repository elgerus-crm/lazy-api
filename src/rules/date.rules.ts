import type { IContract } from '@api/model/entity/contract.entity.ts';
import type { IInvoice } from '@api/model/entity/invoice.entity.ts';
import type { IPriceList } from '@api/model/entity/price-list.entity.ts';
import type { IProject } from '@api/model/entity/project.entity.ts';
import type { IPurchaseOrder } from '@api/model/entity/purchase-order.entity.ts';
import type { IQuote } from '@api/model/entity/quote.entity.ts';
import type { ISalesOrder } from '@api/model/entity/sales-order.entity.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import type { RulesByName } from './business-rule.ts';
import { checkNotBefore } from './checks.ts';

export const quoteRules = {
  validityFollowsQuoteDate: ({ quoteDate, validUntil }) =>
    checkNotBefore('validUntil', validUntil, quoteDate, 'quote date'),
} satisfies RulesByName<EntityData<IQuote>>;

export const contractRules = {
  endFollowsStart: ({ startDate, endDate }) =>
    checkNotBefore('endDate', endDate, startDate, 'start date'),
} satisfies RulesByName<EntityData<IContract>>;

export const projectRules = {
  endFollowsStart: ({ startDate, endDate }) =>
    checkNotBefore('endDate', endDate, startDate, 'start date'),
} satisfies RulesByName<EntityData<IProject>>;

export const priceListRules = {
  endFollowsStart: ({ validFrom, validUntil }) =>
    checkNotBefore('validUntil', validUntil, validFrom, 'first day'),
} satisfies RulesByName<EntityData<IPriceList>>;

export const salesOrderRules = {
  deliveryFollowsOrder: ({ orderDate, requestedDeliveryDate }) =>
    checkNotBefore('requestedDeliveryDate', requestedDeliveryDate, orderDate, 'order date'),
} satisfies RulesByName<EntityData<ISalesOrder>>;

export const purchaseOrderRules = {
  deliveryFollowsOrder: ({ orderDate, expectedDate }) =>
    checkNotBefore('expectedDate', expectedDate, orderDate, 'order date'),
} satisfies RulesByName<EntityData<IPurchaseOrder>>;

export const invoiceRules = {
  dueDateFollowsInvoiceDate: ({ invoiceDate, dueDate }) =>
    checkNotBefore('dueDate', dueDate, invoiceDate, 'invoice date'),
} satisfies RulesByName<EntityData<IInvoice>>;
