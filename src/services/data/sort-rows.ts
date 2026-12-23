import type { EntityRow } from '@api/model/metadata/general/entity-row.ts';
import type { ISort } from './data-source.adapter.ts';

// WHY: a database must be able to sort in the same way. Upper and lower case count as equal.
const collator = new Intl.Collator('en', { sensitivity: 'accent' });

function compareValues(left: unknown, right: unknown): number {
  const isLeftEmpty = left === undefined || left === null;
  const isRightEmpty = right === undefined || right === null;
  if (isLeftEmpty || isRightEmpty) return Number(isRightEmpty) - Number(isLeftEmpty);
  return typeof left === 'string' && typeof right === 'string'
    ? collator.compare(left, right)
    : Number(left) - Number(right);
}

export function sortRows(rows: readonly EntityRow[], { field, isDescending }: ISort): EntityRow[] {
  const direction = isDescending ? -1 : 1;
  return rows.toSorted(
    (left, right) =>
      direction * compareValues(left[field], right[field]) || collator.compare(left.id, right.id),
  );
}
