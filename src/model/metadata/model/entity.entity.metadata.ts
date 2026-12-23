import type { AttributeMetadataType } from '@api/model/metadata/general/attribute.metadata.ts';

export type EntityAttributeName = 'id' | 'name';

export interface BaseEntity {
  /**
   * Unique identifier for the entity
   */
  id: string;
  /**
   * Display name of the entity
   */
  name: string;
}

export interface IEntity<Name extends string = EntityAttributeName> extends BaseEntity {
  /**
   * Key-value pairs of custom metadata for the entity
   */
  attributes: Partial<Record<Name, AttributeMetadataType>>;
}

export class EntityEntityMetadata<
  Name extends string = EntityAttributeName,
> implements IEntity<Name> {
  id: string;
  name: string;
  uiLabel?: string;
  attributes: Partial<Record<Name, AttributeMetadataType>>;

  constructor(data: IEntity<Name>) {
    this.id = data.id;
    this.name = data.name;
    this.attributes = data.attributes;
  }

  get(name: Name): AttributeMetadataType | undefined {
    return this.attributes[name];
  }

  set(name: Name, value: AttributeMetadataType): void {
    this.attributes[name] = value;
  }

  contains(name: string): boolean {
    return this.attributes[name as Name] !== undefined;
  }

  toJSON(): IEntity<Name> {
    return { ...this };
  }
}
