import { describe, expect, it } from '@jest/globals';

import { matchesFilter, parseFilter, quoteValue } from './rsql-filter.ts';
import type { FieldKind } from './rsql-filter.ts';

const KINDS: Record<string, FieldKind> = {
  name: 'string',
  tags: 'string',
  count: 'number',
  isActive: 'boolean',
  createdAt: 'date',
  'address.city': 'string',
  'items.size': 'number',
};

const ROW = {
  name: 'Acme Corp',
  tags: ['big', 'old'],
  count: 10,
  isActive: false,
  createdAt: '2026-01-15T09:30:00Z',
  address: { city: 'Bilbao' },
  items: [{ size: 1 }, { size: 5 }],
};

function matches(text: string, row: object = ROW): boolean {
  const filter = parseFilter(text, (path) => KINDS[path.join('.')]);
  if (!filter.isOk) throw new Error(filter.error);
  return matchesFilter(row, filter.data);
}

describe('filter', () => {
  it.each([
    ['name=="Acme Corp"', true],
    ['name==acme', false],
    ['name!=Acme', true],
    ['count==10', true],
    ['count>9', true],
    ['count=gt=10', false],
    ['count>=10', true],
    ['count=ge=11', false],
    ['count<11', true],
    ['count=lt=10', false],
    ['count<=10', true],
    ['count=le=9', false],
    ['count=in=(1,10)', true],
    ['count=out=(1,10)', false],
    ['isActive==false', true],
    ['createdAt=gt=2026-01-01', true],
    ['createdAt==2026-01-15T10:30:00%2B01:00'.replace('%2B', '+'), true],
    ['address.city==Bilbao', true],
    ['tags==old', true],
    ['tags!=old', false],
    ['tags=out=(new,small)', true],
    ['items.size>4', true],
  ])('%s gives %s', (text, expected) => {
    expect(matches(text)).toBe(expected);
  });

  it.each([
    ['count==10;isActive==true', false],
    ['count==10,isActive==true', true],
    ['count==1,count==10;isActive==false', true],
    ['(count==10,count==1);isActive==true', false],
    ['count==10,(count==1;isActive==true)', true],
  ])('combines conditions in %s', (text, expected) => {
    expect(matches(text)).toBe(expected);
  });

  it.each(['a"b', 'a\\b', 'a\\', 'x);count==1', "it's, (a)", ' ', ''])(
    'reads the quoted value %j back unchanged',
    (value) => {
      const getKind = (): 'string' => 'string';
      const [single, list] = [`id==${quoteValue(value)}`, `id=in=(${quoteValue(value)})`];
      expect(parseFilter(single, getKind)).toMatchObject({ isOk: true, data: { values: [value] } });
      expect(parseFilter(list, getKind)).toMatchObject({ isOk: true, data: { values: [value] } });
    },
  );

  it('matches a missing value only with negative operators', () => {
    expect(matches('address.city==Bilbao', {})).toBe(false);
    expect(matches('count<5', { count: null })).toBe(false);
    expect(matches('address.city!=Bilbao', {})).toBe(true);
    expect(matches('address.city=out=(Bilbao)', { address: null })).toBe(true);
  });

  it.each([
    ['unknown==1', 'Unknown filter field unknown'],
    ['address==1', 'Unknown filter field address'],
    ['count=like=1', 'Unknown filter operator =like='],
    ['count=contains=1', 'count is no text, so =contains= does not work'],
    ['count==many', 'count must be compared with a number'],
    ['isActive==1', 'isActive must be compared with a boolean'],
    ['createdAt>soon', 'createdAt must be compared with a date'],
    ['count==(1,2)', 'Operator == needs one value'],
    ['count=in=1', 'Operator =in= needs a list'],
    ['count==', 'Invalid filter'],
    ['', 'Invalid filter'],
  ])('rejects "%s"', (text, message) => {
    const filter = parseFilter(text, (path) => KINDS[path.join('.')]);
    expect(filter.isOk || filter.error).toContain(message);
  });
});
