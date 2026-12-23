import type { ILead } from '@api/model/entity/lead.entity.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import type { RulesByName } from './business-rule.ts';

export const leadRules = {
  convertedNeedsAccount: ({ status, convertedAccountId }) =>
    status === 'converted' && convertedAccountId === undefined
      ? [{ field: 'convertedAccountId', message: 'is required for a converted lead' }]
      : [],
} satisfies RulesByName<EntityData<ILead>>;
