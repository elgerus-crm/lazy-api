import type { IAccount } from '@api/model/entity/account.entity.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import type { RulesByName } from './business-rule.ts';

export const accountRules = {
  creditNeedsActiveAccount: ({ creditLimit = 0, status }) =>
    creditLimit > 0 && status !== 'active'
      ? [{ field: 'creditLimit', message: 'only an active account can have credit' }]
      : [],
} satisfies RulesByName<EntityData<IAccount>>;
