import { ACCOUNT } from '@api/model/entity/account.entity.ts';
import type { EntityRow } from '@api/model/metadata/general/entity-row.ts';
import { accountRules } from './account.rules.ts';
import type { BusinessRule, RulesByName } from './business-rule.ts';

/** WHY: entities are checked against `openapi.yaml` before a rule sees them, so their type is known. */
function forRows<T>(rules: RulesByName<T>): RulesByName {
  return rules as unknown as RulesByName;
}

const RULES = new Map<string, RulesByName>([[ACCOUNT, forRows(accountRules)]]);

export function getRule(entityType: string, name: string): BusinessRule<EntityRow> | undefined {
  const rules = RULES.get(entityType);
  return rules !== undefined && Object.hasOwn(rules, name) ? rules[name] : undefined;
}
