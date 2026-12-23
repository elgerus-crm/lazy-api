import { describe, expect, it } from '@jest/globals';

import { toLayout } from './slot-layout';
import type { IItemState } from './ui.types';

const item = (id: string, slotNumber: number): IItemState => ({
  id,
  name: id,
  itemType: 'form',
  slotNumber,
  controls: [],
  columns: [],
});

function describeRows(...parameters: Parameters<typeof toLayout>): unknown[] {
  return toLayout(...parameters).rows.map((row) =>
    row.map((placed) => [placed.item.id, placed.width, placed.offset]),
  );
}

describe('toLayout', () => {
  const slots = [
    { slotNumber: 3, row: 2, column: 4, columnSpan: 6 },
    { slotNumber: 2, row: 1, column: 7, columnSpan: 6 },
    { slotNumber: 1, row: 1, column: 1, columnSpan: 6 },
  ];

  it('places items by slot number, not by their order', () => {
    expect(describeRows(slots, [item('c', 3), item('b', 2), item('a', 1)])).toEqual([
      [
        ['a', 50, 0],
        ['b', 50, 0],
      ],
      [['c', 50, 25]],
    ]);
  });

  it('shows an item without a slot at the end', () => {
    const items = [item('lost', 9), item('a', 1)];
    expect(describeRows(slots, items)).toEqual([[['a', 50, 0]], [['lost', 100, 0]]]);
    expect(toLayout(slots, items).misplaced).toEqual([items[0]]);
  });
});
