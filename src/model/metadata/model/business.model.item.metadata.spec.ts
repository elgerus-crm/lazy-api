import { describe, expect, it } from '@jest/globals';

import { BusinessModelItemEntityMetadata } from './business.model.item.metadata.ts';

class DerivedItemEntity extends BusinessModelItemEntityMetadata<'region' | 'tier'> {
  override readonly entityType = 'derived_item';
}

function createItem(): DerivedItemEntity {
  return new DerivedItemEntity({
    id: 'item_1',
    name: 'Billing',
    attributes: { name: 'Billing label', region: 'eu-west-1' },
  });
}

describe('class derived from BusinessModelItemEntity', () => {
  it('accepts its own attributes along with the inherited ones', () => {
    const item = createItem();
    item.set('tier', 2);

    expect(item.get('name')).toBe('Billing label');
    expect(item.get('region')).toBe('eu-west-1');
    expect(item.get('tier')).toBe(2);
  });

  it('rejects undeclared attribute names when compiling', () => {
    // @ts-expect-error 'unknown' is not a declared attribute name
    expect(createItem().get('unknown')).toBeUndefined();
  });

  it('includes its attributes in its JSON', () => {
    expect(JSON.parse(JSON.stringify(createItem()))).toEqual({
      id: 'item_1',
      name: 'Billing',
      entityType: 'derived_item',
      attributes: { name: 'Billing label', region: 'eu-west-1' },
    });
  });
});
