import type { EntityEventType } from '@api/model/entity/entity-event-type.type.ts';
import type { IEntityEvent } from '@api/model/entity/entity-event.entity.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import type { EntityRow } from '@api/model/metadata/general/entity-row.ts';
import type { IEntityBusinessLogicService, IRuleResult } from './business-rule.ts';
import { getRule } from './rules.ts';

export type EventRow = EntityData<IEntityEvent>;

/** Runs the rules of the given rows in the order of the table, each rule once. */
export function runRules(rows: readonly EventRow[], entity: EntityRow): IRuleResult[] {
  const names = rows
    .filter((row) => row.targetEntity === entity.entityType)
    .toSorted((left, right) => left.order - right.order)
    .map((row) => row.rule);
  return [...new Set(names)].flatMap((name) => {
    const rule = getRule(String(entity.entityType), name);
    // The server checks the names when it starts, so the table was changed since then.
    if (rule === undefined)
      throw new Error(`Unknown rule ${name} for ${String(entity.entityType)}`);
    return rule(entity);
  });
}

/** One line that clients can show, in the same form as the errors of wrong data. */
export function describeRuleResults(results: readonly IRuleResult[]): string {
  return results
    .map(({ field, message }) => (field === undefined ? message : `${field}: ${message}`))
    .join('; ');
}

/** Finds the rules of a business event in the event table and runs them. */
export class EntityBusinessLogicService implements IEntityBusinessLogicService {
  private readonly events: readonly EventRow[];

  constructor(events: readonly EventRow[]) {
    this.events = events;
  }

  event(entity: EntityRow, type: EntityEventType, fields?: readonly string[]): IRuleResult[] {
    const rows = this.events.filter(
      ({ event, targetField }) =>
        event === type &&
        (fields === undefined || targetField === undefined || fields.includes(targetField)),
    );
    return runRules(rows, entity);
  }
}
