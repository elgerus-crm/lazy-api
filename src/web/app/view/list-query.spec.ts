import { describe, expect, it } from '@jest/globals';

import { toQuery, toSort } from './list-query';
import type { IColumn } from '../ui/ui.types';

const toColumn = (attributeName: string, valueType: IColumn['valueType']): IColumn => ({
  attributeName,
  valueType,
  label: attributeName,
  isSortable: true,
});
const columns = [
  toColumn('name', 'string'),
  toColumn('amount', 'number'),
  toColumn('isMain', 'boolean'),
  toColumn('due', 'date'),
];

describe('toQuery', () => {
  it.each([
    ['  ', undefined],
    ['acme', '(name=contains="acme")'],
    ['12', '(name=contains="12",amount==12)'],
    ['a" or \\ (b)', '(name=contains="a\\" or \\\\ (b)")'],
  ])('searches %j in all columns that can contain it', (search, expected) => {
    expect(toQuery(columns, { search, filters: {} })).toBe(expected);
  });

  it.each([
    ['name', ' x ', 'name=contains="x"'],
    ['amount', '5', 'amount==5'],
    ['amount', '= 5', 'amount==5'],
    ['amount', '>= -1.5', 'amount>=-1.5'],
    ['amount', '>', undefined],
    ['amount', '-', undefined],
    ['amount', 'abc', 'id==""'],
    ['isMain', 'false', 'isMain==false'],
    ['due', '2026-12-31', 'due>="2026-12-31T00:00:00.000Z";due<"2027-01-01T00:00:00.000Z"'],
    ['unknown', 'x', undefined],
  ])('filters the column %s by %j', (name, value, expected) => {
    expect(toQuery(columns, { search: '', filters: { [name]: value } })).toBe(expected);
  });

  it('needs all filters and the search to match', () => {
    expect(toQuery(columns, { search: 'a', filters: { amount: '1', name: 'b' } })).toBe(
      '(name=contains="a");name=contains="b";amount==1',
    );
  });

  it('finds nothing if no column can contain the text', () => {
    expect(toQuery([toColumn('amount', 'number')], { search: 'a', filters: {} })).toBe('id==""');
  });
});

it('writes the order', () => {
  const base = { search: '', filters: {} };
  expect(toSort(base)).toBeUndefined();
  expect(toSort({ ...base, sort: { attributeName: 'name', isDescending: false } })).toBe('name');
  expect(toSort({ ...base, sort: { attributeName: 'name', isDescending: true } })).toBe('-name');
});
