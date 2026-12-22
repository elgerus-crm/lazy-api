import { BUSINESS_COMPONENT } from '@api/model/metadata/constants/entity.names.ts';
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
   * Kind of entity, always `business_component`
   */
  entityType: string;
}

export class BusinessModelItemEntityMetadata<ExtraName extends string = never>
  extends EntityEntityMetadata<BusinessModelItemAttributeName | ExtraName>
  implements BusinessModelItem<ExtraName>
{
  entityType: string;

  constructor(data: BusinessModelItem<ExtraName>) {
    super(data);
    this.entityType = BUSINESS_COMPONENT;
  }

  override toJSON(): BusinessModelItem<ExtraName> {
    return { ...this };
  }
}
