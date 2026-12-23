import { parse } from '@rsql/parser';

import type { Result } from '@api/model/metadata/general/result.ts';

/** How the values of a field are compared. */
export type FieldKind = 'string' | 'number' | 'boolean' | 'date';

export type FilterOperator =
  '==' | '!=' | '>' | '>=' | '<' | '<=' | '=in=' | '=out=' | '=contains=';

export type FilterValue = string | number | boolean;

/** Compares one field, given as a path such as `['address', 'city']`. */
export interface IFilterCondition {
  type: 'condition';
  path: string[];
  kind: FieldKind;
  operator: FilterOperator;
  values: FilterValue[];
}

export interface IFilterGroup {
  type: 'and' | 'or';
  left: Filter;
  right: Filter;
}

/** Matches rows without a value in the field. The server adds it; no filter text can contain it. */
export interface IFilterMissing {
  type: 'missing';
  path: string[];
}

/** Checked filter. It does not depend on RSQL, so any adapter can translate it. */
export type Filter = IFilterCondition | IFilterGroup | IFilterMissing;

type Expression = ReturnType<typeof parse>;
type GetFieldKind = (path: readonly string[]) => FieldKind | undefined;

const OPERATORS = new Map<string, FilterOperator>([
  ['==', '=='],
  ['!=', '!='],
  ['>', '>'],
  ['=gt=', '>'],
  ['>=', '>='],
  ['=ge=', '>='],
  ['<', '<'],
  ['=lt=', '<'],
  ['<=', '<='],
  ['=le=', '<='],
  ['=in=', '=in='],
  ['=out=', '=out='],
  ['=contains=', '=contains='],
]);

function isLogic(operator: string, symbol: ';' | ',', word: 'and' | 'or'): boolean {
  return operator === symbol || operator === word;
}

function toValue(text: string, kind: FieldKind): FilterValue | undefined {
  switch (kind) {
    case 'number':
      return text.trim() !== '' && Number.isFinite(Number(text)) ? Number(text) : undefined;
    case 'boolean':
      return text === 'true' || text === 'false' ? text === 'true' : undefined;
    case 'date':
      return Number.isNaN(Date.parse(text)) ? undefined : Date.parse(text);
    case 'string':
      return text;
  }
}

function convert(expression: Expression, getFieldKind: GetFieldKind): Result<Filter, string> {
  if (expression.type === 'LOGIC') {
    const left = convert(expression.left, getFieldKind);
    if (!left.isOk) return left;
    const right = convert(expression.right, getFieldKind);
    if (!right.isOk) return right;
    const type = isLogic(expression.operator, ';', 'and') ? 'and' : 'or';
    return { isOk: true, data: { type, left: left.data, right: right.data } };
  }

  const { selector } = expression.left;
  const path = selector.split('.');
  const kind = getFieldKind(path);
  if (kind === undefined) return { isOk: false, error: `Unknown filter field ${selector}` };
  const operator = OPERATORS.get(expression.operator);
  if (operator === undefined) {
    return { isOk: false, error: `Unknown filter operator ${expression.operator}` };
  }

  if (operator === '=contains=' && kind !== 'string') {
    return { isOk: false, error: `${selector} is no text, so ${operator} does not work` };
  }

  const texts = [expression.right.value].flat();
  const isList = Array.isArray(expression.right.value);
  if (isList !== (operator === '=in=' || operator === '=out=')) {
    return { isOk: false, error: `Operator ${operator} needs ${isList ? 'one value' : 'a list'}` };
  }
  const values = texts.map((text) => toValue(text, kind)).filter((value) => value !== undefined);
  if (values.length !== texts.length) {
    return { isOk: false, error: `${selector} must be compared with a ${kind}` };
  }
  return { isOk: true, data: { type: 'condition', path, kind, operator, values } };
}

/** Writes a value so that it cannot change the meaning of a filter. */
export function quoteValue(value: string): string {
  return `"${value.replace(/[\\"]/g, '\\$&')}"`;
}

/** Reads an RSQL filter such as `status==active;address.city=in=(Bilbao,Madrid)`. */
export function parseFilter(text: string, getFieldKind: GetFieldKind): Result<Filter, string> {
  let expression: Expression;
  try {
    expression = parse(text);
  } catch (error) {
    return { isOk: false, error: `Invalid filter: ${(error as Error).message}` };
  }
  return convert(expression, getFieldKind);
}

/** Collects the values at a path. A list gives the values of all its items. */
function readValues(value: unknown, path: readonly string[]): unknown[] {
  if (Array.isArray(value)) return value.flatMap((item) => readValues(item, path));
  if (value === undefined || value === null) return [];
  const [name, ...rest] = path;
  if (name === undefined) return [value];
  return typeof value === 'object' && Object.hasOwn(value, name)
    ? readValues((value as Record<string, unknown>)[name], rest)
    : [];
}

function compare(actual: FilterValue, operator: FilterOperator, expected: FilterValue): boolean {
  switch (operator) {
    case '>':
      return actual > expected;
    case '>=':
      return actual >= expected;
    case '<':
      return actual < expected;
    case '<=':
      return actual <= expected;
    case '=contains=':
      return String(actual).toLowerCase().includes(String(expected).toLowerCase());
    default:
      return actual === expected;
  }
}

/** Applies a filter in memory. A field without a value only matches `!=` and `=out=`. */
export function matchesFilter(row: object, filter: Filter): boolean {
  if (filter.type === 'missing') return readValues(row, filter.path).length === 0;
  if (filter.type !== 'condition') {
    const isLeftMatch = matchesFilter(row, filter.left);
    // The right side only matters if the left side does not decide the result.
    return isLeftMatch === (filter.type === 'and') ? matchesFilter(row, filter.right) : isLeftMatch;
  }

  const { path, kind, operator, values } = filter;
  const actualValues = readValues(row, path)
    .map((value) => (kind === 'date' ? toValue(String(value), kind) : (value as FilterValue)))
    .filter((value) => value !== undefined);
  const isMatch = actualValues.some((actual) =>
    values.some((expected) => compare(actual, operator, expected)),
  );
  return operator === '!=' || operator === '=out=' ? !isMatch : isMatch;
}
