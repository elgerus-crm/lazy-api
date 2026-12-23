import {
  BusinessModelItemEntityMetadata,
  type BusinessModelItemAttributeName,
} from './business.model.item.metadata.ts';
import type { UiEventType } from '@api/model/entity/ui-event-type.type.ts';
import type { BaseEntity, IEntity } from './entity.entity.metadata.ts';

/** Reacts to the UI events of an entity. Business events are separate: a table translates them. */
export interface IUiBusinessLogicService {
  handle(entity: BaseEntity, event: UiEventType, field?: string): Promise<void>;
}

/** Base of every `Ui...` entity: adds UI events and the logic that reacts to them. */
export abstract class UiEntity<
  ExtraName extends string = never,
> extends BusinessModelItemEntityMetadata<ExtraName> {
  // WHY: a `#` field never appears in the JSON of the entity.
  readonly #logic: IUiBusinessLogicService | undefined;

  constructor(
    data: IEntity<BusinessModelItemAttributeName | ExtraName>,
    logic?: IUiBusinessLogicService,
  ) {
    super(data);
    this.#logic = logic;
  }

  /** Passes the event to the UI logic. Does nothing if the entity has none. */
  async emit(event: UiEventType, field?: string): Promise<void> {
    await this.#logic?.handle(this, event, field);
  }
}
