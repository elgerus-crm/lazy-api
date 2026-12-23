import type { EntityEventType } from '@api/model/entity/entity-event-type.type.ts';
import type { EntityRow } from '@api/model/metadata/general/entity-row.ts';

/** A broken rule. */
export interface IRuleResult {
  /** Field that the user should correct; left out if the whole entity is wrong. */
  field?: string;
  message: string;
}

/**
 * Checks an entity and returns what is wrong with it. Rules use only the entity they receive, so the
 * browser and the server can run the same ones.
 */
export type BusinessRule<T> = (entity: T) => IRuleResult[];

/** Rules by name, which is how the event table refers to them. */
export type RulesByName<T = EntityRow> = Readonly<Record<string, BusinessRule<T>>>;

export interface IEntityBusinessLogicService {
  /**
   * Runs the rules of an event. With `fields`, it skips the rules of other fields; rules without a field
   * always run.
   */
  event(entity: EntityRow, type: EntityEventType, fields?: readonly string[]): IRuleResult[];
}
