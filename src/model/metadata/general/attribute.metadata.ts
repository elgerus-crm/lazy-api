import { MultiSelectableSortedSet } from '@api/model/metadata/model/multiset.select.metadata.ts';
import { SelectableSetAttributeMetadata } from '@api/model/metadata/model/select.metadata.ts';
import { EntityEntityMetadata } from '../model/entity.entity.metadata.js';

export type AttributeMetadataType =
  | string
  | SelectableSetAttributeMetadata<string | number>
  | number
  | MultiSelectableSortedSet<string | number>
  | boolean
  | EntityEntityMetadata
  | object
  | object[]
  | null;

export type AttributeMetadataValues =
  | 'string'
  | 'single-select'
  | 'multi-select'
  | 'number'
  | 'boolean'
  | 'BaseEntity'
  | 'object'
  | 'object[]'
  | 'null';
export interface AttributeMetadata<T extends AttributeMetadataType = AttributeMetadataType> {
  value: T;
  type: AttributeMetadataValues;
}
export class AttributeMetadataEntity<
  T extends AttributeMetadataType = AttributeMetadataType,
> implements AttributeMetadata<T> {
  value: T;
  type: AttributeMetadataValues;

  constructor(value: T) {
    this.value = value;
    this.type = this.getType(value);
  }

  setAttribute(value: T): void {
    this.value = value;
  }

  getAttribute(): T {
    return this.value;
  }

  private getType(value: T): AttributeMetadataValues {
    if (value === null) {
      return 'null';
    }
    switch (typeof value) {
      case typeof SelectableSetAttributeMetadata<string | number>:
        return 'single-select';
      case typeof MultiSelectableSortedSet<string | number>:
        return 'multi-select';
      case typeof EntityEntityMetadata:
        return 'BaseEntity';
      case 'number':
        return 'single-select';
      case 'boolean':
        return 'boolean';
      case 'object':
        if (Array.isArray(value)) return 'object[]';
        return 'object';
    }
    return typeof value as AttributeMetadataValues;
  }
}
