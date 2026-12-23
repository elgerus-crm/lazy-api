import {
  EntityEntityMetadata,
  type EntityAttributeName,
  type IEntity,
} from './entity.entity.metadata.ts';

/** Attribute names every business model item accepts. Derived classes add theirs as `ExtraName`. */
export type BusinessModelItemAttributeName = EntityAttributeName | 'entityType';

export interface BusinessModelItem<ExtraName extends string = never> extends IEntity<
  BusinessModelItemAttributeName | ExtraName
> {
  /**
   * Kind of entity, for example `account`
   */
  entityType: string;
}

/** Base of every entity that belongs to a business model. Each derived class sets its own type. */
export abstract class BusinessModelItemEntityMetadata<ExtraName extends string = never>
  extends EntityEntityMetadata<BusinessModelItemAttributeName | ExtraName>
  implements BusinessModelItem<ExtraName>
{
  abstract readonly entityType: string;

  override toJSON(): BusinessModelItem<ExtraName> {
    return { ...this };
  }
}
