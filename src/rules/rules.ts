import { ACCOUNT } from '@api/model/entity/account.entity.ts';
import { CONTRACT } from '@api/model/entity/contract.entity.ts';
import { CONTRACT_LINE } from '@api/model/entity/contract-line.entity.ts';
import { INVOICE } from '@api/model/entity/invoice.entity.ts';
import { INVOICE_LINE } from '@api/model/entity/invoice-line.entity.ts';
import { LEAD } from '@api/model/entity/lead.entity.ts';
import { OPPORTUNITY_LINE } from '@api/model/entity/opportunity-line.entity.ts';
import { PRICE_LIST } from '@api/model/entity/price-list.entity.ts';
import { PROJECT } from '@api/model/entity/project.entity.ts';
import { PURCHASE_ORDER } from '@api/model/entity/purchase-order.entity.ts';
import { PURCHASE_ORDER_LINE } from '@api/model/entity/purchase-order-line.entity.ts';
import { QUOTE } from '@api/model/entity/quote.entity.ts';
import { QUOTE_LINE } from '@api/model/entity/quote-line.entity.ts';
import { SALES_ORDER } from '@api/model/entity/sales-order.entity.ts';
import { SALES_ORDER_LINE } from '@api/model/entity/sales-order-line.entity.ts';
import { STOCK_MOVEMENT } from '@api/model/entity/stock-movement.entity.ts';
import type { EntityRow } from '@api/model/metadata/general/entity-row.ts';
import { accountRules } from './account.rules.ts';
import type { BusinessRule, RulesByName } from './business-rule.ts';
import {
  contractRules,
  invoiceRules,
  priceListRules,
  projectRules,
  purchaseOrderRules,
  quoteRules,
  salesOrderRules,
} from './date.rules.ts';
import { leadRules } from './lead.rules.ts';
import { lineRules } from './line.rules.ts';
import { stockMovementRules } from './stock-movement.rules.ts';

/** WHY: entities are checked against `openapi.yaml` before a rule sees them, so their type is known. */
function forRows<T>(rules: RulesByName<T>): RulesByName {
  return rules as unknown as RulesByName;
}

const RULES = new Map<string, RulesByName>([
  [ACCOUNT, forRows(accountRules)],
  [CONTRACT, forRows(contractRules)],
  [CONTRACT_LINE, forRows(lineRules)],
  [INVOICE, forRows(invoiceRules)],
  [INVOICE_LINE, forRows(lineRules)],
  [LEAD, forRows(leadRules)],
  [OPPORTUNITY_LINE, forRows(lineRules)],
  [PRICE_LIST, forRows(priceListRules)],
  [PROJECT, forRows(projectRules)],
  [PURCHASE_ORDER, forRows(purchaseOrderRules)],
  [PURCHASE_ORDER_LINE, forRows(lineRules)],
  [QUOTE, forRows(quoteRules)],
  [QUOTE_LINE, forRows(lineRules)],
  [SALES_ORDER, forRows(salesOrderRules)],
  [SALES_ORDER_LINE, forRows(lineRules)],
  [STOCK_MOVEMENT, forRows(stockMovementRules)],
]);

export function getRule(entityType: string, name: string): BusinessRule<EntityRow> | undefined {
  const rules = RULES.get(entityType);
  return rules !== undefined && Object.hasOwn(rules, name) ? rules[name] : undefined;
}
