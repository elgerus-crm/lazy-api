import type { RulesByName } from './business-rule.ts';

/** Rules for the lines of opportunities, quotes, orders, invoices and contracts. */
export const lineRules = {
  quantityIsPositive: ({ quantity }) =>
    quantity > 0 ? [] : [{ field: 'quantity', message: 'must be more than 0' }],
} satisfies RulesByName<{ quantity: number }>;
