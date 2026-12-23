import { describe, expect, it } from '@jest/globals';

import { describeProblems } from '@api/model/metadata/general/problem.ts';
import type { EntityRow } from '@api/model/metadata/general/entity-row.ts';
import { EntityBusinessLogicService } from './entity-business-logic.service.ts';
import type { EventRow } from './entity-business-logic.service.ts';
import { getRule } from './rules.ts';

const BROKEN = [{ field: 'creditLimit', message: 'only an active account can have credit' }];

function createAccount(fields: object): EntityRow {
  return { id: '1', name: 'Acme', entityType: 'account', status: 'active', ...fields };
}

function createEvent(fields: Partial<EventRow> = {}): EventRow {
  return {
    id: 'event',
    name: 'Event',
    entityType: 'entity_event',
    attributes: {},
    targetEntity: 'account',
    uiEvents: [],
    event: 'validate',
    rule: 'creditNeedsActiveAccount',
    order: 10,
    ...fields,
  };
}

describe('creditNeedsActiveAccount', () => {
  it.each([
    [{ status: 'active', creditLimit: 5 }, []],
    [{ status: 'pending' }, []],
    [{ status: 'pending', creditLimit: 0 }, []],
    [{ status: 'pending', creditLimit: 5 }, BROKEN],
    [{ status: 'suspended', creditLimit: 0.5 }, BROKEN],
  ])('checks %j', (fields, expected) => {
    expect(getRule('account', 'creditNeedsActiveAccount')?.(createAccount(fields))).toEqual(
      expected,
    );
  });
});

describe('EntityBusinessLogicService', () => {
  const broken = createAccount({ status: 'pending', creditLimit: 5 });

  it('runs the rules of the event, each rule once', () => {
    const service = new EntityBusinessLogicService([
      createEvent({ targetField: 'creditLimit' }),
      createEvent({ targetField: 'status', order: 20 }),
    ]);
    expect(service.event(broken, 'validate')).toEqual(BROKEN);
    expect(service.event(broken, 'save')).toEqual([]);
  });

  it('skips the rules of other fields, but not those of the whole entity', () => {
    const forField = new EntityBusinessLogicService([createEvent({ targetField: 'status' })]);
    expect(forField.event(broken, 'validate', ['name'])).toEqual([]);
    expect(forField.event(broken, 'validate', ['name', 'status'])).toEqual(BROKEN);
    const forEntity = new EntityBusinessLogicService([createEvent()]);
    expect(forEntity.event(broken, 'validate', ['name'])).toEqual(BROKEN);
  });

  it('ignores the rules of other entities', () => {
    const service = new EntityBusinessLogicService([createEvent()]);
    expect(service.event({ ...broken, entityType: 'address' }, 'validate')).toEqual([]);
  });

  it('runs rules in the order of the table', () => {
    // The first unknown rule stops the run, which shows the order.
    const service = new EntityBusinessLogicService([
      createEvent({ rule: 'second', order: 20 }),
      createEvent({ rule: 'first', order: 10 }),
    ]);
    expect(() => service.event(broken, 'validate')).toThrow('Unknown rule first for account');
  });
});

describe('describeProblems', () => {
  it('names the fields', () => {
    expect(describeProblems([...BROKEN, { message: 'is locked' }])).toBe(
      'creditLimit: only an active account can have credit; is locked',
    );
  });
});

describe('getRule', () => {
  it.each([
    ['account', 'unknown'],
    ['account', 'constructor'],
    ['unknown', 'creditNeedsActiveAccount'],
  ])('does not find %s.%s', (entityType, name) => {
    expect(getRule(entityType, name)).toBeUndefined();
  });
});
