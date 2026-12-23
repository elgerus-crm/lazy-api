import type { IColumn, IListCriteria } from '../ui/ui.types';

const DAY = 24 * 60 * 60 * 1000;
/** WHY: no record has an empty id. A number field has to say that it does not contain "abc". */
const NOTHING = 'id==""';

/** Writes a value so that it cannot change the meaning of a filter. */
function quote(value: string): string {
  return `"${value.replace(/[\\"]/g, '\\$&')}"`;
}

function isNumber(text: string): boolean {
  return text !== '' && Number.isFinite(Number(text));
}

function toNumberFilter(name: string, text: string): string | undefined {
  const [, operator = '', number = ''] = /^(>=|<=|>|<|=)?\s*(.*)$/.exec(text) ?? [];
  // The user is still typing.
  if (number === '' || number === '-') return undefined;
  if (!isNumber(number)) return NOTHING;
  return `${name}${operator === '' || operator === '=' ? '==' : operator}${number}`;
}

/** WHY a range: the field can also contain a time. */
function toDateFilter(name: string, text: string): string | undefined {
  const start = Date.parse(text);
  if (Number.isNaN(start)) return undefined;
  const end = new Date(start + DAY).toISOString();
  return `${name}>=${quote(new Date(start).toISOString())};${name}<${quote(end)}`;
}

function toColumnFilter({ attributeName, valueType }: IColumn, input: string): string | undefined {
  const text = input.trim();
  if (text === '') return undefined;
  switch (valueType) {
    case 'string':
      return `${attributeName}=contains=${quote(text)}`;
    case 'number':
      return toNumberFilter(attributeName, text);
    case 'date':
      return toDateFilter(attributeName, text);
    case 'boolean':
      return `${attributeName}==${text}`;
    case undefined:
      return undefined;
  }
}

/** Finds the text in any column that shows texts, and in number columns if it is a number. */
function toSearch(columns: readonly IColumn[], input: string): string | undefined {
  const text = input.trim();
  if (text === '') return undefined;
  const parts = columns.flatMap(({ attributeName, valueType }) => {
    if (valueType === 'string') return [`${attributeName}=contains=${quote(text)}`];
    return valueType === 'number' && isNumber(text) ? [`${attributeName}==${text}`] : [];
  });
  return parts.length === 0 ? NOTHING : `(${parts.join(',')})`;
}

/** The filter for the server, or undefined if all records are wanted. */
export function toQuery(
  columns: readonly IColumn[],
  { search, filters }: IListCriteria,
): string | undefined {
  const parts = [
    toSearch(columns, search),
    ...columns.map((column) => toColumnFilter(column, filters[column.attributeName] ?? '')),
  ].filter((part) => part !== undefined);
  return parts.length === 0 ? undefined : parts.join(';');
}

export function toSort({ sort }: IListCriteria): string | undefined {
  return sort && `${sort.isDescending ? '-' : ''}${sort.attributeName}`;
}
