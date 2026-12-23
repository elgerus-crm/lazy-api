import { BSONRegExp } from 'mongodb';
import type { Document } from 'mongodb';

import type { Filter, FilterOperator, FilterValue, IFilterCondition } from './rsql-filter.ts';

const COMPARISONS = {
  '>': '$gt',
  '>=': '$gte',
  '<': '$lt',
  '<=': '$lte',
} as const satisfies Partial<Record<FilterOperator, string>>;

function getComparison(operator: FilterOperator): string | undefined {
  return Object.hasOwn(COMPARISONS, operator)
    ? COMPARISONS[operator as keyof typeof COMPARISONS]
    : undefined;
}

/** The id of a row is the key of its document. */
export function toField(path: readonly string[]): string {
  return path.length === 1 && path[0] === 'id' ? '_id' : path.join('.');
}

function escapePattern(text: string): string {
  return text.replace(/[\\^$.*+?()[\]{}|#\s-]/g, '\\$&').replaceAll('\0', '\\x00');
}

/** WHY not a plain text: a sorted query compares plain texts without looking at the case. */
function toExactText(value: FilterValue): FilterValue | BSONRegExp {
  return typeof value === 'string' ? new BSONRegExp(`\\A${escapePattern(value)}\\z`) : value;
}

/** Dates are stored as texts such as 2026-04-07 or 2026-04-07T10:00:00Z, so the texts do not compare. */
function toDateMatch({ path, operator, values }: IFilterCondition): Document {
  const field = `$${toField(path)}`;
  const comparison = getComparison(operator) ?? '$eq';
  const matches = values.map((value) => ({
    [comparison]: ['$$date', { $literal: new Date(Number(value)) }],
  }));
  const date = { $convert: { input: '$$item', to: 'date', onError: null, onNull: null } };
  return {
    $expr: {
      $anyElementTrue: {
        $map: {
          input: { $cond: [{ $isArray: field }, field, [field]] },
          as: 'item',
          in: {
            $let: {
              vars: { date },
              in: { $and: [{ $ne: ['$$date', null] }, { $or: matches }] },
            },
          },
        },
      },
    },
  };
}

function toMatch(condition: IFilterCondition, isSorted: boolean): Document {
  const { path, kind, operator, values } = condition;
  if (kind === 'date') return toDateMatch(condition);
  const field = toField(path);
  if (operator === '=contains=') {
    return { [field]: { $regex: escapePattern(String(values[0])), $options: 'i' } };
  }
  const comparison = getComparison(operator);
  return comparison === undefined
    ? { [field]: { $in: isSorted ? values.map(toExactText) : values } }
    : { [field]: { [comparison]: values[0] } };
}

/**
 * Translates a filter so that it finds the same rows as `matchesFilter`. `isSorted` is for queries with
 * the text order of the lists; they cannot compare texts with `<` or `>`, see `comparesTexts`.
 */
export function toMongoFilter(filter: Filter, isSorted: boolean): Document {
  if (filter.type === 'missing') {
    // An empty list, or a list of empty values, has no value either.
    const types = ['string', 'number', 'bool', 'object'];
    return { [toField(filter.path)]: { $not: { $type: types } } };
  }
  if (filter.type !== 'condition') {
    const parts = [filter.left, filter.right].map((part) => toMongoFilter(part, isSorted));
    return filter.type === 'and' ? { $and: parts } : { $or: parts };
  }
  const match = toMatch(filter, isSorted);
  return filter.operator === '!=' || filter.operator === '=out=' ? { $nor: [match] } : match;
}

/** Whether the filter compares texts with `<` or `>`, which depends on the case. */
export function comparesTexts(filter: Filter): boolean {
  if (filter.type === 'missing') return false;
  if (filter.type !== 'condition') return comparesTexts(filter.left) || comparesTexts(filter.right);
  return filter.kind === 'string' && getComparison(filter.operator) !== undefined;
}
