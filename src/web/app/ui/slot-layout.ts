import type { IItemState, ISlot } from './ui.types';

const COLUMNS = 12;

export interface IPlacedItem {
  item: IItemState;
  /** Percentages of the width of the page. */
  width: number;
  /** Empty space in front of the item. */
  offset: number;
}

export interface ILayout {
  rows: IPlacedItem[][];
  /** Items whose slot does not exist. They have a row of their own at the end. */
  misplaced: IItemState[];
}

function toPercent(columns: number): number {
  return (columns / COLUMNS) * 100;
}

/** Puts each item into the slot with its number. */
export function toLayout(slots: readonly ISlot[], items: readonly IItemState[]): ILayout {
  const rows = new Map<number, IPlacedItem[]>();
  const ends = new Map<number, number>();
  const ordered = slots.toSorted(
    (left, right) => left.row - right.row || left.column - right.column,
  );
  for (const { slotNumber, row, column, columnSpan } of ordered) {
    for (const item of items.filter((candidate) => candidate.slotNumber === slotNumber)) {
      const end = ends.get(row) ?? 1;
      const placed = {
        item,
        width: toPercent(Math.min(columnSpan, COLUMNS)),
        offset: toPercent(Math.max(column - end, 0)),
      };
      rows.set(row, [...(rows.get(row) ?? []), placed]);
      ends.set(row, Math.max(end, column) + columnSpan);
    }
  }
  const known = new Set(slots.map(({ slotNumber }) => slotNumber));
  const misplaced = items.filter(({ slotNumber }) => !known.has(slotNumber));
  return {
    rows: [...rows.values(), ...misplaced.map((item) => [{ item, width: 100, offset: 0 }])],
    misplaced,
  };
}
